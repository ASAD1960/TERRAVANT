"""Inference for the separate TERRAVANT cotton SAR disease model."""
import json
import logging
import threading

import numpy as np

from app.core.config import get_settings
from app.ml.registry import ModelUnavailable, registry

log = logging.getLogger(__name__)
_lock = threading.Lock()
_state = {}


def _load():
    global _state
    directory = get_settings().ML_ARTIFACT_DIR / "cotton_sar_disease"
    weights = directory / "model.pt"
    classes_file = directory / "classes.json"
    metadata_file = directory / "metadata.json"

    if not all(p.is_file() for p in (weights, classes_file, metadata_file)):
        raise ModelUnavailable("Cotton SAR model artifacts are incomplete.")

    try:
        signature = tuple(
            (p.stat().st_mtime_ns, p.stat().st_size)
            for p in (weights, classes_file, metadata_file)
        )
    except OSError as exc:
        raise ModelUnavailable("Cannot inspect cotton model artifacts.") from exc

    with _lock:
        if _state.get("signature") == signature:
            return _state

        try:
            meta = registry.metadata("cotton_sar_disease")
            classes = json.loads(classes_file.read_text(encoding="utf-8"))
            if (
                not isinstance(classes, list)
                or not classes
                or any(not isinstance(c, str) or not c.strip() for c in classes)
                or len(classes) != len(set(classes))
            ):
                raise ValueError("Invalid cotton class list.")

            size = meta.get("image_size")
            if not isinstance(size, int) or not 64 <= size <= 1024:
                raise ValueError("Invalid image size in cotton metadata.")

            categories = meta.get("class_categories", {})
            if not isinstance(categories, dict):
                raise ValueError("Invalid cotton class category mapping.")

            import torch
            from torchvision import transforms

            model = torch.jit.load(str(weights), map_location="cpu").eval()
            transform = transforms.Compose([
                transforms.Resize((size, size)),
                transforms.ToTensor(),
                transforms.Normalize(
                    mean=[0.485, 0.456, 0.406],
                    std=[0.229, 0.224, 0.225],
                ),
            ])

            with torch.inference_mode():
                output = model(torch.zeros(1, 3, size, size))

            if (
                not isinstance(output, torch.Tensor)
                or output.ndim != 2
                or tuple(output.shape) != (1, len(classes))
                or not torch.isfinite(output).all()
            ):
                raise ValueError("Cotton model output validation failed.")

            _state = {
                "torch": torch,
                "model": model,
                "transform": transform,
                "classes": classes,
                "categories": categories,
                "metadata": meta,
                "signature": signature,
            }
            log.info("Loaded cotton SAR model version %s", meta["version"])
            return _state

        except ModelUnavailable:
            raise
        except Exception as exc:
            log.exception("Could not load cotton SAR model")
            raise ModelUnavailable("Cotton SAR model could not be loaded.") from exc


def predict_cotton_disease(image):
    state = _load()
    torch = state["torch"]

    try:
        tensor = state["transform"](image).unsqueeze(0)
        with torch.inference_mode():
            logits = state["model"](tensor)
            probabilities = torch.softmax(logits, dim=1)[0].cpu().numpy()

        if (
            probabilities.ndim != 1
            or len(probabilities) != len(state["classes"])
            or not np.isfinite(probabilities).all()
        ):
            raise ValueError("Invalid cotton model prediction output.")

        order = np.argsort(probabilities)[::-1][:3]
        top_index = int(order[0])
        top_label = state["classes"][top_index]
        confidence = float(probabilities[top_index])
        threshold = float(get_settings().DISEASE_CONFIDENCE_THRESHOLD)
        uncertain = confidence < threshold

        alternatives = [
            {
                "label": state["classes"][int(i)],
                "probability": float(probabilities[int(i)]),
            }
            for i in order
        ]

        meta = state["metadata"]
        source = meta.get("data_source", {})
        source_name = (
            source.get("name", "SAR-CLD-2024")
            if isinstance(source, dict)
            else str(source)
        )

        limitations = list(meta.get("limitations", []))
        limitations.append(
            "Not validated on Punjab, Pakistan field images."
        )

        return {
            "predicted_class": "uncertain" if uncertain else top_label,
            "top_label": top_label,
            "category": state["categories"].get(top_label, "unverified"),
            "confidence": confidence,
            "is_uncertain": uncertain,
            "alternatives": alternatives,
            "model_version": meta["version"],
            "data_source": source_name,
            "message": (
                "Low-confidence result; seek an expert assessment."
                if uncertain
                else "Possible cotton leaf class match. Confirm in the field before treatment."
            ),
            "limitations": list(dict.fromkeys(limitations)),
        }
    except ModelUnavailable:
        raise
    except Exception as exc:
        log.exception("Cotton SAR inference failed")
        raise ModelUnavailable("Cotton SAR prediction failed.") from exc
