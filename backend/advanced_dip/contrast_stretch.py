# PixelStudio | Advanced DIP / Contrast Stretch
import numpy as np
from pixels import clamp255
from advanced_dip.shared import _to_luminance

# ------------------------------------------------------------------
# Start contrast_stretch
# Expands the dynamic range of intensity values to span the full [0, 255]
# interval.
# ------------------------------------------------------------------
def contrast_stretch(out, settings):
    # s = ((r - r_min) / (r_max - r_min)) · 255
    # Inputs from the card: lowPercentile, highPercentile.
    # Process the working copy out and return RGBA pixels with the original alpha.
    low_pct = float(np.clip(settings.get("lowPercentile", 1), 0, 20))
    high_pct = float(np.clip(settings.get("highPercentile", 99), 80, 100))
    gray = _to_luminance(out)
    r_min = float(np.percentile(gray, low_pct))
    r_max = float(np.percentile(gray, high_pct))
    span = max(1.0, r_max - r_min)
    stretched = ((out[..., :3].astype(np.float32) - r_min) / span) * 255.0
    out[..., :3] = clamp255(stretched)
    return out
# End contrast_stretch
