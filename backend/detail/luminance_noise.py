# Detail Enhancement | Luminance noise reduction
import cv2
import numpy as np


# ------------------------------------------------------------------
# Start reduce_luminance
# Use an edge-preserving bilateral blur on brightness only.
# ------------------------------------------------------------------
def reduce_luminance(ycrcb, lum_strength):
    # Blend the indicated plane using lum_strength percent and return the updated YCrCb array.
    y_ch = ycrcb[..., 0]
    lum_blend = float(np.clip(lum_strength / 100.0, 0.0, 1.0))
    if lum_blend > 0.0:
        y_smooth = cv2.bilateralFilter(y_ch, d=3, sigmaColor=21.0, sigmaSpace=1.5)
        ycrcb[..., 0] = y_ch + (y_smooth - y_ch) * lum_blend
    return ycrcb
# End reduce_luminance
