# PixelStudio | Light / Highlights
import numpy as np

# ------------------------------------------------------------------
# Start highlights
# Weight the upper range and protect the darkest tones.
# ------------------------------------------------------------------
def highlights(t, light):
    # Read the highlights slider from light. Return adjusted normalized tones t.
    highlights = float(light.get("highlights", 0)) / 100.0
    if highlights != 0.0:
        t = t + highlights * 0.45 * np.power(t, 2.0) * (1.0 - np.power(1.0 - t, 4.0))
    return t
# End highlights
