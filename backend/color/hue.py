# PixelStudio | Color / Hue


# ------------------------------------------------------------------
# Start hue
# Rotate normalized hues around the 360 degree circle.
# ------------------------------------------------------------------
def hue(h, hue_shift):
    # Add hue_shift degrees to hue h and return angles wrapped at 360 degrees.
    if hue_shift != 0.0:
        h = (h + hue_shift + 360.0) % 360.0
    return h
# End hue
