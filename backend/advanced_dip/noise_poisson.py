# PixelStudio | Advanced DIP / Noise Poisson
import numpy as np
from pixels import clamp255

# ------------------------------------------------------------------
# Start noise_poisson
# Approximate photon noise by scaling random Gaussian values by the square root
# of intensity.
# ------------------------------------------------------------------
def noise_poisson(out, settings):
    # I' ≈ I + s · √I · N(0, 1)  (Gaussian approximation to Poisson(λ=I))
    # Inputs from the card: intensity, seed.
    # Process the working copy out and return RGBA pixels with the original alpha.
    rng = np.random.default_rng(int(settings.get("seed", 42)))
    strength = float(np.clip(float(settings.get("intensity", 50)) / 50.0, 0.1, 4.0))
    rgb_f = out[..., :3].astype(np.float32)
    z = rng.normal(0.0, 1.0, size=rgb_f.shape).astype(np.float32)
    noisy = rgb_f + z * np.sqrt(np.maximum(1.0, rgb_f)) * strength
    out[..., :3] = clamp255(noisy)
    return out
# End noise_poisson
