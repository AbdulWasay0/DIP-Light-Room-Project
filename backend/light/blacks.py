# PixelStudio | Light / Blacks
import numpy as np

# ------------------------------------------------------------------
# Start blacks
# Weight dark levels by the cube of inverse intensity.
# ------------------------------------------------------------------
def blacks(t, light):
    # Read the blacks slider from light. Return adjusted normalized tones t.
    blacks = float(light.get("blacks", 0)) / 100.0
    if blacks != 0.0:
        t = t + blacks * 0.25 * np.power(1.0 - t, 3.0)
    return t
# End blacks
