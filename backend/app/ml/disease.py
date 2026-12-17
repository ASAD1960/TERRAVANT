
"""Plant disease inference using an ONNX Runtime model.

Low-confidence predictions return an explicit uncertain result.
Missing or invalid model artifacts produce ModelUnavailable.
"""

import io
import json
import logging
import threading

import numpy as np
import onnxruntime as ort
from PIL import Image, UnidentifiedImageError

from app.core.config import get_settings
from app.ml.registry import ModelUnavailable, registry

log = logging.getLogger(__name__)

_lock = threading.Lock()
_state: dict = {}


def _load():
    with _lock:
        settings = get_settings()
        directory = settings.ML_ARTIFACT_DIR / "disease_detection"

        model_path = directory / "model.onnx"
        classes_path = directory / "classes.json"
        metadata_path = directory / "metadata.json"
        paths = (model_path, classes_path, metadata_path)

        if not all(path.is_file() for path in paths):
            raise ModelUnavailable(
                "Disease model artifacts are incomplete. "
                "Deploy the ONNX disease detection model."
            )

        try:
            signature = tuple(
                (path.stat().st_mtime_ns, path.stat().st_size)
                for path in paths
            )
        except OSError as exc:
            raise ModelUnavailable(
                "Cannot inspect disease model artifacts."
            ) from exc

        if _state.get("signature") == signature:
            return _state

        try:
            meta = registry.metadata("disease_detection")
            classes = json.loads(classes_path.read_text(encoding="utf-8"))

            if (
                not isinstance(classes, list)
                or not classes
                or not all(
                    isinstance(label, str) and label.strip()
                    for label in classes
                )
                or len(classes) != len(set(classes))
            ):
                raise ValueError("Invalid disease class definitions.")

            version = meta.get("version")
            if not isinstance(version, str) or not version:
                raise ValueError("Invalid disease model version.")

            size = meta.get("image_size", 224)
            if (
                not isinstance(size, int)
                or isinstance(size, bool)
                or not 64 <= size <= 1024
            ):
                raise ValueError("Invalid model image size.")

            normalization = meta.get("normalization", {})
            mean = np.asarray(
                normalization.get("mean", [0.485, 0.456, 0.406]),
                dtype=np.float32,
            )
            std = np.asarray(
                normalization.get("std", [0.229, 0.224, 0.225]),
                dtype=np.float32,
            )

            if (
                mean.shape != (3,)
                or std.shape != (3,)
                or not np.isfinite(mean).all()
                or not np.isfinite(std).all()
                or np.any(std <= 0)
            ):
                raise ValueError("Invalid image normalization metadata.")

            session = ort.InferenceSession(
                str(model_path),
                providers=["CPUExecutionProvider"],
            )

            inputs = session.get_inputs()
            outputs = session.get_outputs()

            if (
                len(inputs) != 1
                or len(outputs) != 1
                or inputs[0].name != "image"
                or outputs[0].name != "logits"
            ):
                raise ValueError("Unexpected ONNX model interface.")

            sample = np.zeros((1, 3, size, size), dtype=np.float32)
            output = session.run(["logits"], {"image": sample})[0]

            if (
                output.shape != (1, len(classes))
                or not np.isfinite(output).all()
            ):
                raise ValueError(
                    "Model output dimensions or values are invalid."
                )

            _state.clear()
            _state.update(
                session=session,
                input_name=inputs[0].name,
                output_name=outputs[0].name,
                size=size,
                mean=mean.reshape(1, 3, 1, 1),
                std=std.reshape(1, 3, 1, 1),
                classes=classes,
                meta=meta,
                signature=signature,
            )
            return _state

        except ModelUnavailable:
            raise
        except ImportError as exc:
            raise ModelUnavailable(
                "ONNX Runtime dependencies are unavailable. "
                "See requirements-dl.txt."
            ) from exc
        except Exception as exc:
            log.exception("Failed loading disease detection model")
            raise ModelUnavailable(
                "Disease detection model could not be loaded."
            ) from exc


def reset():
    """Clear cached disease model."""
    with _lock:
        _state.clear()


def validate_image(raw: bytes) -> Image.Image:
    """Validate actual image bytes instead of trusting file metadata."""
    try:
        if not raw:
            raise ValueError("empty image")

        with Image.open(io.BytesIO(raw)) as img:
            img.verify()

        with Image.open(io.BytesIO(raw)) as img:
            if img.format not in ("JPEG", "PNG", "WEBP"):
                raise ValueError("unsupported image format")

            if img.width * img.height > get_settings().MAX_IMAGE_PIXELS:
                raise ValueError("image exceeds maximum pixel limit")

            if min(img.size) < 64:
                raise ValueError("image too small")

            return img.convert("RGB")

    except (
        UnidentifiedImageError,
        Image.DecompressionBombError,
        Image.DecompressionBombWarning,
        ValueError,
        OSError,
    ) as exc:
        raise ValueError(f"Invalid image: {exc}") from exc


def predict_disease(img: Image.Image) -> dict:
    state = _load()

    try:
        resized = img.convert("RGB").resize(
            (state["size"], state["size"]),
            Image.Resampling.BILINEAR,
        )
        array = np.asarray(resized, dtype=np.float32) / 255.0
        tensor = np.transpose(array, (2, 0, 1))[None, ...]
        tensor = np.ascontiguousarray(
            (tensor - state["mean"]) / state["std"],
            dtype=np.float32,
        )

        logits = state["session"].run(
            [state["output_name"]],
            {state["input_name"]: tensor},
        )[0]

        if (
            logits.shape != (1, len(state["classes"]))
            or not np.isfinite(logits).all()
        ):
            raise ValueError("Invalid disease model output.")

        shifted = logits[0] - np.max(logits[0])
        exp = np.exp(shifted)
        probabilities = exp / exp.sum()

        if not np.isfinite(probabilities).all():
            raise ValueError("Invalid prediction probabilities.")

        indices = np.argsort(probabilities)[::-1][:min(3, len(state["classes"]))]

        alternatives = [
            {
                "label": state["classes"][int(index)],
                "probability": round(float(probabilities[index]), 4),
            }
            for index in indices
        ]

    except Exception as exc:
        log.exception("Disease inference failed")
        raise ModelUnavailable(
            "Disease detection model could not process this image."
        ) from exc

    confidence = alternatives[0]["probability"]
    uncertain = (
        confidence < get_settings().DISEASE_CONFIDENCE_THRESHOLD
    )

    return {
        "predicted_class": (
            "uncertain" if uncertain else alternatives[0]["label"]
        ),
        "top_label": alternatives[0]["label"],
        "confidence": confidence,
        "is_uncertain": uncertain,
        "alternatives": alternatives,
        "model_version": state["meta"]["version"],
        "data_source": state["meta"].get("data_source", "unknown"),
        "message": (
            "The model is not confident. Retake the photo "
            "(single leaf, good light, in focus) or consult an advisor."
            if uncertain
            else "Possible match only. This is a model prediction, "
            "not a confirmed diagnosis."
        ),
        "limitations": [
            "Model trained on 38 PlantVillage classes.",
            "Field performance should be evaluated under local growing conditions.",
        ],
    }
