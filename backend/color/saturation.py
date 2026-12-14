# PixelStudio | Color / Saturation
import numpy as np

# ------------------------------------------------------------------
# Start saturation
# Scale saturation uniformly within the valid range.
# ------------------------------------------------------------------
def saturation(s, sat_adj):
    # Return unit saturation s multiplied by one plus sat_adj, clipped at both ends.
    if sat_adj != 0.0:
        s = np.clip(s * (1.0 + sat_adj), 0.0, 1.0)
    return s
# End saturation
