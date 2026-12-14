# PixelStudio | Advanced DIP / Noise Speckle
import numpy as np
import math
from pixels import clamp255

# ------------------------------------------------------------------
# Start noise_speckle
# Simulates signal-dependent multiplicative noise common in coherent radar and
# ultrasound.
# ------------------------------------------------------------------
def noise_speckle(out, settings):
    # I'(x,y) = I(x,y) · (1 + η),  η ~ N(0, σ²)
    # Inputs from the card: variance, seed.
    # Process the working copy out and return RGBA pixels with the original alpha.
    rng = np.random.default_rng(int(settings.get("seed", 42)))
    var = float(np.clip(float(settings.get("variance", 15)) / 100.0, 0.0, 1.0))
    sigma = math.sqrt(var)
    h, w = out.shape[:2]
    noise = rng.normal(0.0, sigma, size=(h, w, 1)).astype(np.float32)
    out[..., :3] = clamp255(out[..., :3].astype(np.float32) * (1.0 + noise))
    return out
# End noise_speckle
