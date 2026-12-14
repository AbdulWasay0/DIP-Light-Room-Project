# PixelStudio | Light / Shadows
# Lift or lower shadows with a smooth highlight cutoff.
import numpy as np

# Start shadows
def shadows(t, light):
    # Read the shadows slider from light. Return adjusted normalized tones t.
    shadows = float(light.get("shadows", 0)) / 100.0
    if shadows != 0.0:
        t = t + shadows * 0.45 * np.power(1.0 - t, 2.0) * (1.0 - np.power(t, 4.0))
    return t
# End shadows
