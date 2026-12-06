"""Train an experimental crop recommendation classifier using real CSV data.

Required CSV columns:
nitrogen|N, phosphorus|P, potassium|K, temperature,
humidity, ph, rainfall, label

Experimental artifacts are saved outside the production model directory.
"""

import argparse
import json
from pathlib import Path

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'ml'))

import numpy as np
import pandas as pd

from sklearn.ensemble import (
    GradientBoostingClassifier,
    RandomForestClassifier,
)
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
)
from sklearn.model_selection import (
    StratifiedKFold,
    cross_val_score,
    train_test_split,
)
from sklearn.tree import DecisionTreeClassifier

from shared.common import save_sklearn_artifact
from shared.synthetic import CROP_FEATURES

RENAME = {"N": "nitrogen", "P": "phosphorus", "K": "potassium"}

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_OUTPUT = ROOT / "ml" / "experiments" / "crop_recommendation_candidate"


def load(csv_path):
    df = pd.read_csv(csv_path).rename(columns=RENAME)

    required = set(CROP_FEATURES + ["label"])
    missing = required - set(df.columns)

    if missing:
        raise SystemExit(f"CSV missing columns: {sorted(missing)}")

    df = df[CROP_FEATURES + ["label"]].copy()

    for column in CROP_FEATURES:
        df[column] = pd.to_numeric(df[column], errors="coerce")

    df["label"] = df["label"].astype("string").str.strip().str.lower()
    df = df.dropna().drop_duplicates()

    if df.empty:
        raise SystemExit("No valid records remain after cleaning.")

    if len(df["label"].unique()) < 2:
        raise SystemExit("At least two crop classes are required.")

    counts = df["label"].value_counts()

    if counts.min() < 7:
        raise SystemExit(
            "Every crop class needs at least 7 valid records "
            "for the stratified split and 5-fold CV."
        )

    if not np.isfinite(df[CROP_FEATURES].to_numpy(dtype=float)).all():
        raise SystemExit("CSV contains non-finite feature values.")

    return df


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--csv", required=True, help="Real, documented crop dataset CSV")
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--version", default="0.2.0")
    parser.add_argument("--out-root", type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()

    csv_path = Path(args.csv).resolve()

    if not csv_path.is_file():
        raise SystemExit(f"Dataset not found: {csv_path}")

    df = load(csv_path)

    X = df[CROP_FEATURES]
    y = df["label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        stratify=y,
        random_state=args.seed,
    )

    candidates = {
        "decision_tree": DecisionTreeClassifier(
            max_depth=12,
            random_state=args.seed,
        ),
        "random_forest": RandomForestClassifier(
            n_estimators=300,
            min_samples_leaf=2,
            n_jobs=-1,
            random_state=args.seed,
        ),
        "gradient_boosting": GradientBoostingClassifier(
            random_state=args.seed,
        ),
    }

    cv = StratifiedKFold(
        n_splits=5,
        shuffle=True,
        random_state=args.seed,
    )

    scores = {
        name: float(
            np.mean(
                cross_val_score(
                    model,
                    X_train,
                    y_train,
                    cv=cv,
                    scoring="f1_macro",
                    n_jobs=-1,
                )
            )
        )
        for name, model in candidates.items()
    }

    best_name = max(scores, key=scores.get)
    model = candidates[best_name].fit(X_train, y_train)
    predictions = model.predict(X_test)

    report = classification_report(
        y_test,
        predictions,
        output_dict=True,
        zero_division=0,
    )

    metrics = {
        "accuracy": float(accuracy_score(y_test, predictions)),
        "f1_macro": float(f1_score(y_test, predictions, average="macro")),
        "cv_f1_macro": scores,
        "selected_model": best_name,
        "n_records": int(len(df)),
        "n_train": int(len(X_train)),
        "n_test": int(len(X_test)),
        "per_class_f1": {
            label: float(report[label]["f1-score"])
            for label in model.classes_
        },
        "confusion_matrix": confusion_matrix(
            y_test,
            predictions,
            labels=model.classes_,
        ).tolist(),
        "labels": [str(label) for label in model.classes_],
    }

    importances = getattr(
        model,
        "feature_importances_",
        np.zeros(len(CROP_FEATURES)),
    )

    metadata = {
        "version": args.version,
        "model_type": type(model).__name__,
        "data_source": f"user-supplied-csv:{csv_path.name}",
        "feature_order": CROP_FEATURES,
        "metrics": metrics,
        "feature_importances": dict(
            zip(CROP_FEATURES, map(float, importances))
        ),
        "feature_medians": X.median().to_dict(),
        "feature_ranges": {
            column: [
                float(X[column].min()),
                float(X[column].max()),
            ]
            for column in CROP_FEATURES
        },
        "regional_validation": (
            "NOT DONE - independent Punjab field validation required."
        ),
        "production_status": "EXPERIMENTAL - NOT APPROVED",
    }

    save_sklearn_artifact(
        "crop_recommendation",
        model,
        metadata,
        out_root=args.out_root,
    )

    print(json.dumps(metadata, indent=2))
    print(f"\nExperimental artifact root: {args.out_root}")


if __name__ == "__main__":
    main()
