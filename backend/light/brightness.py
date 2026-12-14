# PixelStudio | Light / Brightness


# ------------------------------------------------------------------
# Start brightness
# Shift all levels by up to 128 intensity steps.
# ------------------------------------------------------------------
def brightness(v, light):
    # Read the brightness slider from light. Return adjusted intensity levels v.
    brightness_offset = (float(light.get("brightness", 0)) / 100.0) * 128.0
    v = v + brightness_offset
    return v
# End brightness
