# PixelStudio | Effects / Dehaze
import numpy as np
from pixels import clamp255

# ------------------------------------------------------------------
# Start apply_dehaze
# Estimate atmospheric light using the maximum dark channel.
# ------------------------------------------------------------------
def apply_dehaze(rgba: np.ndarray, amount: float) -> np.ndarray:
    # Read RGBA pixels and amount. Return filtered pixels with alpha intact.
    """Dark Channel Prior approximation for atmospheric haze reduction."""
    if amount <= 0:
        return rgba
    out = rgba.copy()
    rgb_f = out[..., :3].astype(np.float32)
    omega = float(np.clip((amount / 100.0) * 0.85, 0.0, 0.9))

    dark = np.min(rgb_f, axis=-1)
    max_idx = np.unravel_index(np.argmax(dark), dark.shape)
    atm = np.maximum(180.0, rgb_f[max_idx])

    norm_min = np.min(rgb_f / atm[None, None, :], axis=-1)
    t = np.maximum(0.2, 1.0 - omega * norm_min)[..., None]
    recovered = (rgb_f - atm[None, None, :]) / t + atm[None, None, :]
    out[..., :3] = clamp255(recovered)
    return out
# End apply_dehaze
