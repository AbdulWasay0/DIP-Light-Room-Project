# PixelStudio | Light / Contrast
# Scale distances from the midpoint 127.5.


# Start contrast
def contrast(v, light):
    # Read the contrast slider from light. Return adjusted intensity levels v.
    contrast_val = float(light.get("contrast", 0))
    contrast_factor = (259.0 * (contrast_val * 1.2 + 255.0)) / (255.0 * (259.0 - contrast_val * 1.2))
    if contrast_val != 0.0:
        v = contrast_factor * (v - 127.5) + 127.5
    return v
# End contrast
