# PixelStudio | Effects / Vignette
import numpy as np
import math

# ------------------------------------------------------------------
# Start apply_vignette
# Smoothly darken pixels beyond a normalized radius.
# ------------------------------------------------------------------
def apply_vignette(rgb_f, effects):
    # Use effects on floating RGB planes. Return values before final byte rounding.
    h, w = rgb_f.shape[:2]
    vig_amt = float(np.clip(float(effects.get("vignetteAmount", 0)) / 100.0, 0.0, 1.0))
    if vig_amt > 0.0:
        vig_mid = float(np.clip(float(effects.get("vignetteMidpoint", 50)) / 100.0, 0.05, 0.95))
        vig_feather = float(np.clip(float(effects.get("vignetteFeather", 50)) / 100.0, 0.05, 1.0))
        cx, cy = w * 0.5, h * 0.5
        max_dist = math.sqrt(cx * cx + cy * cy) or 1.0
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / max_dist
        inner = vig_mid * 0.8
        outer = inner + vig_feather * 0.7 + 0.05
        t = np.clip((dist - inner) / (outer - inner), 0.0, 1.0)
        t = t * t * (3.0 - 2.0 * t)
        factor = (1.0 - vig_amt * 0.85 * t)[..., None]
        rgb_f = rgb_f * factor
    return rgb_f
# End apply_vignette
