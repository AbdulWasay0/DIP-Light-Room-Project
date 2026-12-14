# PixelStudio | Advanced DIP / Noise Gaussian
import numpy as np
import math
from pixels import clamp255

# ------------------------------------------------------------------
# Start noise_gaussian
# Adds zero-mean (or shifted) normally distributed sensor noise for filter
# benchmarking.
# ------------------------------------------------------------------
def noise_gaussian(out, settings):
    # I'(x,y) = I(x,y) + η,  η ~ N(μ, σ²)
    # Inputs from the card: mean, variance, intensity, seed.
    # Process the working copy out and return RGBA pixels with the original alpha.
    rng = np.random.default_rng(int(settings.get("seed", 42)))
    mean = float(settings.get("mean", 0))
    sigma = math.sqrt(max(0.0, float(settings.get("variance", 400))))
    intensity = float(np.clip(float(settings.get("intensity", 100)) / 100.0, 0.0, 2.0))
    noise = rng.normal(mean, sigma, size=out[..., :3].shape).astype(np.float32) * intensity
    out[..., :3] = clamp255(out[..., :3].astype(np.float32) + noise)
    return out
# End noise_gaussian
