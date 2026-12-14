# PixelStudio | Light / Gamma
import numpy as np

# ------------------------------------------------------------------
# Start gamma
# Apply inverse gamma to normalized levels, then restore the byte scale.
# ------------------------------------------------------------------
def gamma(v, light):
    # Read the gamma slider from light. Return adjusted intensity levels v.
    gamma = float(np.clip(light.get("gamma", 1.0), 0.1, 3.0))
    inv_gamma = 1.0 / gamma
    if abs(gamma - 1.0) > 0.001:
        v = 255.0 * np.power(v / 255.0, inv_gamma)
    return v
# End gamma
