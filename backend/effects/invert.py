# PixelStudio | Effects / Invert


# ------------------------------------------------------------------
# Start apply_invert
# Subtract each channel from the maximum intensity.
# ------------------------------------------------------------------
def apply_invert(rgb_f, effects):
    # Use effects on floating RGB planes. Return values before final byte rounding.
    if effects.get("invert"):
        rgb_f = 255.0 - rgb_f
    return rgb_f
# End apply_invert
