# Detail Enhancement | Chroma noise reduction
import cv2
import numpy as np


# ------------------------------------------------------------------
# Start reduce_chroma
# Average the two color-difference channels with a 3 or 5 pixel kernel.
# ------------------------------------------------------------------
def reduce_chroma(ycrcb, color_strength):
    # Blend the indicated plane using color_strength percent and return the updated YCrCb array.
    cr_ch, cb_ch = ycrcb[..., 1], ycrcb[..., 2]
    col_blend = float(np.clip(color_strength / 100.0, 0.0, 1.0))
    if col_blend > 0.0:
        k = 5 if color_strength > 50 else 3
        cr_smooth = cv2.blur(cr_ch, (k, k))
        cb_smooth = cv2.blur(cb_ch, (k, k))
        ycrcb[..., 1] = cr_ch + (cr_smooth - cr_ch) * col_blend
        ycrcb[..., 2] = cb_ch + (cb_smooth - cb_ch) * col_blend
    return ycrcb
# End reduce_chroma
