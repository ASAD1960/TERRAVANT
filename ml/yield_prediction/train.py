"""Train an experimental yield regressor from a documented CSV dataset.

Required columns:
crop, rainfall, temperature, irrigated,
fertilizer_kg_ha, soil_ph, yield_t_ha

Experimental artifacts are saved separately from production.
"""

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "ml"))

import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

from shared.common import save_sklearn_artifact
from shared.synthetic import YIELD_FEATURES

DEFAULT_OUTPUT = ROOT / "ml" / "experiments" / "yield_prediction_candidate"

REQUIRED = [
    "crop",
    "rainfall",
    "temperature",
    "irrigated",
    "fertilizer_kg_ha",
    "soil_ph",
    "yield_t_ha",
]

NUMERIC = [
    "rainfall",
    "temperature",
    "fertilizer_kg_ha",
    "soil_ph",
    "yield_t_ha",
]


def load_dataset(path):
    df = pd.read_csv(path)

    missing = set(REQUIRED) - set(df.columns)
    if missing:
        raise SystemExit(f"CSV missing columns: {sorted(missing)}")

    df = df[REQUIRED].copy()
    df["crop"] = df["crop"].astype("string").str.strip().str.lower()

    for column in NUMERIC:
        df[column] = pd.to_numeric(df[column], errors="coerce")

    irrigation = (
        df["irrigated"]
        .astype("string")
        .str.strip()
        .str.lower()
        .map({
            "true": 1.0,
            "false": 0.0,
            "1": 1.0,
            "0": 0.0,
            "yes": 1.0,
            "no": 0.0,
        })
    )
    df["irrigated"] = irrigation

    df = df.dropna().drop_duplicates()

    if len(df) < 20:
        raise SystemExit("At least 20 valid records are required.")

    if df["crop"].nunique() < 2:
        raise SystemExit("At least two crop categories are required.")

    if not np.isfinite(df[NUMERIC].to_numpy(dtype=float)).all():
        raise SystemExit("Dataset contains non-finite numeric values.")

    if (df["yield_t_ha"] <= 0).any():
        raise SystemExit("Yield values must be positive.")

    if not df["irrigated"].isin([0.0, 1.0]).all():
        raise SystemExit("Irrigated values must resolve to true/false or 1/0.")

    crops = sorted(df["crop"].unique())
    crop_mapping = {crop: index for index, crop in enumerate(crops)}
    df["crop_idx"] = df["crop"].map(crop_mapping)

    return df, crops


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--csv",
        required=True,
        help="Real, documented yield dataset CSV",
    )
    parser.add_argument("--seed", type=int, default=7)
    parser.add_argument("--version", default="0.2.0")
    parser.add_argument("--out-root", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    csv_path = Path(args.csv).resolve()
    if not csv_path.is_file():
        raise SystemExit(f"Dataset not found: {csv_path}")

    df, crops = load_dataset(csv_path)

    X = df[YIELD_FEATURES]
    y = df["yield_t_ha"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=args.seed,
    )

    model = RandomForestRegressor(
        n_estimators=300,
        min_samples_leaf=3,
        n_jobs=-1,
        random_state=args.seed,
    )
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    metrics = {
        "mae": float(mean_absolute_error(y_test, predictions)),
        "rmse": float(np.sqrt(mean_squared_error(y_test, predictions))),
        "r2": float(r2_score(y_test, predictions)),
        "records": int(len(df)),
        "n_train": int(len(X_train)),
        "n_test": int(len(X_test)),
    }

    metadata = {
        "version": args.version,
        "model_type": "RandomForestRegressor",
        "data_source": f"user-supplied-csv:{csv_path.name}",
        "feature_order": YIELD_FEATURES,
        "crops": list(crops),
        "metrics": metrics,
        "interval": None,
        "production_status": "EXPERIMENTAL - NOT APPROVED",
        "validation_required": (
            "Independent regional and chronological validation "
            "before production use."
        ),
    }

    save_sklearn_artifact(
        "yield_prediction",
        model,
        metadata,
        out_root=args.out_root,
    )

    print(json.dumps(metadata, indent=2))
    print(f"\nExperimental artifact root: {args.out_root}")


if __name__ == "__main__":
    main()
