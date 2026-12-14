# PixelStudio | Detail / Unsharp Mask
import numpy as np
import cv2
from pixels import clamp255

# ------------------------------------------------------------------
# Start apply_unsharp_mask
# Add the high frequency residual where it exceeds the threshold.
# ------------------------------------------------------------------
def apply_unsharp_mask(rgba: np.ndarray, amount: float, radius: float, threshold: float = 0.0) -> np.ndarray:
    # Read RGBA pixels and amount, radius, threshold. Return filtered pixels with alpha intact.
    if amount <= 0:
        return rgba
    out = rgba.copy()
    rgb_f = out[..., :3].astype(np.float32)
    blurred = cv2.GaussianBlur(rgb_f, (0, 0), sigmaX=max(0.4, radius), borderType=cv2.BORDER_REPLICATE)
    diff = rgb_f - blurred
    factor = amount / 100.0
    if threshold > 0:
        mask = np.abs(diff) >= threshold
        rgb_f = np.where(mask, rgb_f + diff * factor, rgb_f)
    else:
        rgb_f = rgb_f + diff * factor
    out[..., :3] = clamp255(rgb_f)
    return out
# End apply_unsharp_mask
