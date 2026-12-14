# PixelStudio | Advanced DIP / Noise Uniform
import numpy as np
from pixels import clamp255

# ------------------------------------------------------------------
# Start noise_uniform
# Adds bounded uniformly distributed quantization/electronic noise in [-A, +A].
# ------------------------------------------------------------------
def noise_uniform(out, settings):
    # I'(x,y) = I(x,y) + U(-A, +A)
    # Inputs from the card: intensity, seed.
    # Process the working copy out and return RGBA pixels with the original alpha.
    rng = np.random.default_rng(int(settings.get("seed", 42)))
    amp = float(np.clip(float(settings.get("intensity", 40)), 0.0, 150.0))
    noise = rng.uniform(-amp, amp, size=out[..., :3].shape).astype(np.float32)
    out[..., :3] = clamp255(out[..., :3].astype(np.float32) + noise)
    return out
# End noise_uniform
