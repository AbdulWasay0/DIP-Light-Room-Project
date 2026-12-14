# PixelStudio | Light / Whites
import numpy as np

# ------------------------------------------------------------------
# Start whites
# Weight bright levels by the cube of intensity.
# ------------------------------------------------------------------
def whites(t, light):
    # Read the whites slider from light. Return adjusted normalized tones t.
    whites = float(light.get("whites", 0)) / 100.0
    if whites != 0.0:
        t = t + whites * 0.25 * np.power(t, 3.0)
    return t
# End whites
