# ------------------------------------------------------------------
# Start exposure
# Multiply input levels by two raised to the Exposure Value slider.
# ------------------------------------------------------------------
def exposure(v, light):
    # Read the exposure slider from light. Return adjusted intensity levels v.
    exposure_mult = 2.0 ** float(light.get("exposure", 0))
    v = v * exposure_mult
    return v