# PixelStudio | Effects / Finishing
import numpy as np
from pixels import clamp255
from effects.invert import apply_invert
from effects.fade import apply_fade
from effects.vignette import apply_vignette
from effects.grain import apply_grain

# ------------------------------------------------------------------
# Start apply_post_effects
# Finish the image in order, rounding only after the final effect.
# ------------------------------------------------------------------
def apply_post_effects(rgba: np.ndarray, effects: dict) -> np.ndarray:
    # Read RGBA pixels and effects. Return filtered pixels with alpha intact.
    out = rgba.copy()
    rgb_f = out[..., :3].astype(np.float32)

    rgb_f = apply_invert(rgb_f, effects)

    rgb_f = apply_fade(rgb_f, effects)

    rgb_f = apply_vignette(rgb_f, effects)

    rgb_f = apply_grain(rgb_f, effects)

    out[..., :3] = clamp255(rgb_f)
    return out
# End apply_post_effects
