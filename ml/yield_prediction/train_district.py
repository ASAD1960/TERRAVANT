"""Experimental Punjab district-level historical yield forecasting."""

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder


ROOT = Path(__file__).resolve().parents[2]
DEFAULT_DATA = ROOT / "datasets" / "pakistan_district_crop_yield.parquet"
DEFAULT_OUTPUT = ROOT / "ml" / "experiments" / "district_yield_forecast"

CROPS = ["wheat", "rice", "maize", "sugarcane", "cotton"]
CATEGORICAL = ["district_code", "crop_key"]
NUMERIC = [
    "year",
    "lag_1",
    "lag_2",
    "rolling_mean_3",
    "years_since_last",
]
FEATURES = CATEGORICAL + NUMERIC


def metrics(actual, predicted):
    return {
        "mae": round(float(mean_absolute_error(actual, predicted)), 4),
        "rmse": round(float(np.sqrt(mean_squared_error(actual, predicted))), 4),
        "r2": round(float(r2_score(actual, predicted)), 4),
        "records": int(len(actual)),
    }


def main():
    import argparse

    parser = argparse.ArgumentParser()
    parser.add_argument("--data", type=Path, default=DEFAULT_DATA)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    df = pd.read_parquet(args.data)

    df = df[df["province"].str.upper() == "PUNJAB"].copy()
    df["crop_key"] = df["crop"].str.strip().str.lower()
    df["year"] = df["fy"].str[:4].astype(int)

    df = df[
        df["crop_key"].isin(CROPS)
        & (df["yield_t_per_ha"] > 0)
        & (df["area_000ha"] >= 0.1)
        & (df["production_000t"] > 0)
    ].copy()

    df = df.sort_values(
        ["district_code", "crop_key", "year"]
    ).reset_index(drop=True)

    groups = df.groupby(
        ["district_code", "crop_key"], sort=False
    )["yield_t_per_ha"]

    df["lag_1"] = groups.shift(1)
    df["lag_2"] = groups.shift(2)

    df["rolling_mean_3"] = groups.transform(
        lambda values: values.shift(1).rolling(
            window=3, min_periods=1
        ).mean()
    )

    previous_year = df.groupby(
        ["district_code", "crop_key"], sort=False
    )["year"].shift(1)

    df["years_since_last"] = df["year"] - previous_year

    # A record needs at least one earlier observation.
    df = df.dropna(subset=["lag_1"]).copy()

    # A missing second lag means only one earlier observation exists.
    df["lag_2"] = df["lag_2"].fillna(df["lag_1"])

    train = df[df["year"] <= 2021].copy()
    test = df[df["year"].between(2022, 2024)].copy()

    if train.empty or test.empty:
        raise ValueError("Chronological train/test split is empty.")

    if set(test["crop_key"].unique()) != set(CROPS):
        raise ValueError("One or more target crops are missing from test data.")

    preprocessor = ColumnTransformer(
        transformers=[
            (
                "categories",
                OneHotEncoder(handle_unknown="ignore"),
                CATEGORICAL,
            ),
            ("numeric", "passthrough", NUMERIC),
        ]
    )

    model = Pipeline([
        ("preprocessor", preprocessor),
        (
            "regressor",
            RandomForestRegressor(
                n_estimators=400,
                min_samples_leaf=3,
                max_features=0.9,
                n_jobs=-1,
                random_state=42,
            ),
        ),
    ])

    model.fit(train[FEATURES], train["yield_t_per_ha"])

    actual = test["yield_t_per_ha"].to_numpy()
    predictions = np.maximum(
        model.predict(test[FEATURES]), 0
    )
    baseline = test["lag_1"].to_numpy()

    results = {
        "experiment": "Punjab district-level historical yield forecast",
        "data_source": {
            "name": "Pakistan district crop area, production and yield",
            "url": "https://darbar.adaad.org/data/warehouse/crops_district_fy.parquet",
            "underlying_source": "Pakistan Bureau of Statistics data via Data Darbar",
        },
        "geography": "Punjab, Pakistan",
        "crops": CROPS,
        "target": "yield_t_per_ha",
        "features": FEATURES,
        "training_years": "1981-2021, subject to available observations",
        "test_years": "2022-2024",
        "evaluation": "Rolling one-step-ahead; previous observed yields are used",
        "filtering": {
            "positive_yield_required": True,
            "positive_production_required": True,
            "minimum_area_000ha": 0.1,
        },
        "train_records": int(len(train)),
        "test_records": int(len(test)),
        "model": metrics(actual, predictions),
        "last_observed_yield_baseline": metrics(actual, baseline),
        "beats_baseline": bool(
            mean_absolute_error(actual, predictions)
            < mean_absolute_error(actual, baseline)
        ),
        "per_crop": {},
        "limitations": [
            "District-level historical estimates, not farm-level predictions.",
            "Rolling one-step evaluation uses the previous observed actual yield.",
            "No rainfall, soil, irrigation or fertilizer covariates are available.",
            "Source records and historical district boundaries may have inconsistencies.",
            "Evaluation does not establish prospective operational accuracy.",
            "Prediction intervals have not been calibrated.",
        ],
    }

    for crop in CROPS:
        subset = test["crop_key"].eq(crop).to_numpy()
        results["per_crop"][crop] = {
            "model": metrics(actual[subset], predictions[subset]),
            "baseline": metrics(actual[subset], baseline[subset]),
        }

    args.output.mkdir(parents=True, exist_ok=True)

    joblib.dump(model, args.output / "model.joblib")
    (args.output / "metrics.json").write_text(
        json.dumps(results, indent=2),
        encoding="utf-8",
    )

    print(json.dumps(results, indent=2))
    print(f"\nCandidate saved to: {args.output}")


if __name__ == "__main__":
    main()
