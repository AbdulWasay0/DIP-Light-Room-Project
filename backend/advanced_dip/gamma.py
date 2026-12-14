# PixelStudio | Advanced DIP / Gamma
import numpy as np
from pixels import clamp255

# ------------------------------------------------------------------
# Start gamma
# Applies nonlinear power-law tonal mapping; γ < 1 brightens, γ > 1 darkens.
# ------------------------------------------------------------------
def gamma(out, settings):
    # s = 255 · c · (r / 255)^γ
    # Inputs from the card: gamma, c.
    # Process the working copy out and return RGBA pixels with the original alpha.
    gamma = float(np.clip(settings.get("gamma", 1.0), 0.1, 5.0))
    c = float(settings.get("c", 1.0))
    lut = clamp255(255.0 * c * np.power(np.arange(256, dtype=np.float32) / 255.0, gamma))
    out[..., :3] = lut[out[..., :3]]
    return out
# End gamma
