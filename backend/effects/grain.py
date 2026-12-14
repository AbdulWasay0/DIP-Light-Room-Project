# PixelStudio | Effects / Grain
import numpy as np
import math

# ------------------------------------------------------------------
# Start apply_grain
# Expand seeded random noise blocks to match image resolution.
# ------------------------------------------------------------------
def apply_grain(rgb_f, effects):
    # Use effects on floating RGB planes. Return values before final byte rounding.
    h, w = rgb_f.shape[:2]
    grain_amt = float(np.clip(float(effects.get("grainAmount", 0)) / 100.0, 0.0, 1.0))
    if grain_amt > 0.0:
        grain_size = max(1, int(round(float(effects.get("grainSize", 2)))))
        grain_rough = float(np.clip(float(effects.get("grainRoughness", 50)) / 100.0, 0.0, 1.0))
        rng = np.random.default_rng(133742)
        gw = math.ceil(w / grain_size)
        gh = math.ceil(h / grain_size)
        u1 = rng.random((gh, gw), dtype=np.float32) - 0.5
        u2 = rng.random((gh, gw), dtype=np.float32) - 0.5
        grid = (u1 + u2 * (1.0 - grain_rough)) * 2.0 * grain_amt * 48.0
        if grain_size > 1:
            grid = np.repeat(np.repeat(grid, grain_size, axis=0), grain_size, axis=1)[:h, :w]
        rgb_f = rgb_f + grid[..., None]
    return rgb_f
# End apply_grain
