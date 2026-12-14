# PixelStudio | Effects / Fade
import numpy as np

# ------------------------------------------------------------------
# Start apply_fade
# Lift dark pixels while compressing the tonal range.
# ------------------------------------------------------------------
def apply_fade(rgb_f, effects):
    # Use effects on floating RGB planes. Return values before final byte rounding.
    fade = float(np.clip(float(effects.get("fade", 0)) / 100.0, 0.0, 1.0))
    if fade > 0.0:
        lift = fade * 42.0
        compress = 1.0 - fade * 0.16
        rgb_f = rgb_f * compress + lift
    return rgb_f
# End apply_fade
