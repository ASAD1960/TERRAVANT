import math

"""Evidence-aware fertilizer guidance.

Records soil measurements without inferring nutrient deficiency from
unvalidated thresholds or prescribing fertilizer application rates.
"""

RULESET_VERSION = "0.4-measurement-aware"

GROWTH_STAGES = {
    "sowing", "vegetative", "flowering",
    "fruiting", "maturity", "harvest",
}

NUTRIENTS = ("nitrogen", "phosphorus", "potassium")


def _validate_measurement(name: str, value: float) -> float:
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise ValueError(f"Invalid {name} measurement.") from None

    if not math.isfinite(number) or number < 0:
        raise ValueError(f"Invalid {name} measurement.")

    return number


def ph_status(ph: float) -> dict:
    ph = _validate_measurement("pH", ph)
    if not 3 <= ph <= 11:
        raise ValueError("Soil pH must be between 3 and 11.")

    if ph < 5.5:
        status = "acidic"
        note = "Acidic reaction detected. Confirm with a laboratory and assess the soil's amendment requirements."
    elif ph > 8.5:
        status = "strongly_alkaline"
        note = "Strongly alkaline reaction detected. Further assessment may be needed for salinity, sodicity and nutrient availability."
    elif ph > 7.8:
        status = "alkaline"
        note = "Alkaline reaction detected. Some nutrient availability may be affected; interpret alongside soil-test results."
    else:
        status = "screening_range"
        note = "pH recorded. This screening result alone does not establish overall soil suitability."

    return {"value": ph, "status": status, "note": note}


def recommend(
    crop_name: str,
    nitrogen=None,
    phosphorus=None,
    potassium=None,
    ph=None,
    growth_stage=None,
    measurement_metadata=None,
) -> dict:
    if not isinstance(crop_name, str) or not crop_name.strip():
        raise ValueError("Crop name is required.")

    crop = crop_name.strip().lower()

    if growth_stage is not None:
        if not isinstance(growth_stage, str):
            raise ValueError("Invalid growth stage.")
        growth_stage = growth_stage.strip().lower()
        if growth_stage not in GROWTH_STAGES:
            raise ValueError("Unsupported growth stage.")

    if measurement_metadata is None:
        measurement_metadata = {}
    if not isinstance(measurement_metadata, dict):
        raise ValueError("Invalid nutrient measurement metadata.")

    values = {
        "nitrogen": nitrogen,
        "phosphorus": phosphorus,
        "potassium": potassium,
    }

    nutrient_status = {}
    guidance = []
    reasons = []

    for name, value in values.items():
        metadata = measurement_metadata.get(name) or {}
        if not isinstance(metadata, dict):
            raise ValueError(f"Invalid {name} measurement metadata.")

        unit = metadata.get("unit")
        method = metadata.get("method")

        if unit is not None and (not isinstance(unit, str) or len(unit) > 24):
            raise ValueError(f"Invalid {name} measurement unit.")
        if method is not None and (not isinstance(method, str) or len(method) > 120):
            raise ValueError(f"Invalid {name} measurement method.")

        if value is None:
            reasons.append(f"No {name} measurement provided.")
            continue

        number = _validate_measurement(name, value)
        nutrient_status[name] = {
            "value": number,
            "status": "not_interpreted",
            "reference_range": None,
            "unit": unit.strip() if unit and unit.strip() else "unknown",
            "method": method.strip() if method and method.strip() else None,
        }

        if not unit or not unit.strip():
            reasons.append(f"No unit recorded for {name}.")
        if not method or not method.strip():
            reasons.append(f"No laboratory test method recorded for {name}.")

    if nutrient_status:
        guidance.append(
            "Nutrient measurements are recorded without deficiency or "
            "sufficiency classification. Interpretation requires verified "
            "units, nutrient-specific laboratory methods and applicable "
            "Punjab calibration."
        )

    if ph is None:
        reasons.append("No soil pH provided.")
        ph_info = None
    else:
        ph_info = ph_status(ph)
        guidance.append(ph_info["note"])

    if not all(values[name] is not None for name in NUTRIENTS):
        reasons.append("A complete soil nutrient analysis is not available.")

    if not nutrient_status:
        guidance.append(
            "Obtain a laboratory soil analysis before making nutrient-management decisions."
        )

    if growth_stage:
        guidance.append(
            f"Recorded crop stage: {growth_stage}. Fertilizer timing must "
            "follow crop-specific local recommendations."
        )

    guidance.append(
        "For Punjab, use the Soil Fertility Research Institute's "
        "soil-test-based, crop-specific recommendations. Application rates "
        "must account for the field, crop, yield target and management."
    )

    return {
        "nutrient_status": nutrient_status,
        "ph_status": ph_info,
        "guidance": guidance,
        "needs_lab_test": True,
        "lab_test_reasons": reasons or [
            "Verify the laboratory report, nutrient-specific methods and units "
            "against applicable Punjab calibration before interpreting results."
        ],
        "ruleset_version": RULESET_VERSION,
        "disclaimer": (
            "This feature records soil measurements and provides preliminary "
            "screening context. It does not diagnose nutrient deficiency or "
            "calculate fertilizer rates. Use a verified soil-test report and "
            "current Punjab crop-specific recommendations."
        ),
    }
