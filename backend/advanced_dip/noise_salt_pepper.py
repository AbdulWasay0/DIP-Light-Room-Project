# PixelStudio | Advanced DIP / Noise Salt Pepper
import numpy as np

# ------------------------------------------------------------------
# Start noise_salt_pepper
# Randomly corrupts pixels to pure black (0) or pure white (255) at a given
# density.
# ------------------------------------------------------------------
def noise_salt_pepper(out, settings):
    # P(I'=0) = d/2,  P(I'=255) = d/2
    # Inputs from the card: density, seed.
    # Process the working copy out and return RGBA pixels with the original alpha.
    rng = np.random.default_rng(int(settings.get("seed", 42)))
    density = float(np.clip(float(settings.get("density", 5)) / 100.0, 0.0, 0.5))
    h, w = out.shape[:2]
    probs = rng.random((h, w))
    salt = probs < (density * 0.5)
    pepper = (probs >= (density * 0.5)) & (probs < density)
    out[salt, :3] = 255
    out[pepper, :3] = 0
    return out
# End noise_salt_pepper
