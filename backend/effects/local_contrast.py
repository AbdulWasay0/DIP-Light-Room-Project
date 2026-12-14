# PixelStudio | Effects / Local Contrast
import numpy as np
from pixels import clamp255
from effects.texture import apply_texture
from effects.clarity import apply_clarity

# ------------------------------------------------------------------
# Start apply_texture_and_clarity
# Keep floating point precision between texture and clarity.
# ------------------------------------------------------------------
def apply_texture_and_clarity(rgba: np.ndarray, texture: float, clarity: float) -> np.ndarray:
    # Read RGBA pixels and texture, clarity. Return filtered pixels with alpha intact.
    out = rgba.copy()
    rgb_f = out[..., :3].astype(np.float32)
    rgb_f = apply_texture(rgb_f, texture)

    rgb_f = apply_clarity(rgb_f, clarity)

    out[..., :3] = clamp255(rgb_f)
    return out
# End apply_texture_and_clarity
