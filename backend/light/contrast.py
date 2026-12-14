# PixelStudio | Light / Contrast


# ------------------------------------------------------------------
# Start contrast
# Move levels away from midpoint 127.5 for more contrast or toward it for less.
# The midpoint stays fixed.
# ------------------------------------------------------------------
def contrast(v, light):
    # Read the contrast slider from light. Return adjusted intensity levels v.
    contrast_val = float(light.get("contrast", 0))
    contrast_factor = (259.0 * (contrast_val * 1.2 + 255.0)) / (255.0 * (259.0 - contrast_val * 1.2))
    if contrast_val != 0.0:
        v = contrast_factor * (v - 127.5) + 127.5
    return v
# End contrast
