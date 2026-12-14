# PixelStudio | Advanced DIP / Logarithmic
import numpy as np
import math
from pixels import clamp255

# ------------------------------------------------------------------
# Start logarithmic
# Expands dark pixel values while compressing bright high-intensity values.
# ------------------------------------------------------------------
def logarithmic(out, settings):
    # s = c · log(1 + r),  c = (255 / log(256)) · scale
    # Inputs from the card: cScale.
    # Process the working copy out and return RGBA pixels with the original alpha.
    c_scale = float(settings.get("cScale", 1.0))
    c = (255.0 / math.log(256.0)) * c_scale
    lut = clamp255(c * np.log1p(np.arange(256, dtype=np.float32)))
    out[..., :3] = lut[out[..., :3]]
    return out
# End logarithmic
