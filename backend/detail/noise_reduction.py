# Detail Enhancement | Convert to luminance and color planes once for both denoisers.
from detail.chroma_noise import reduce_chroma
from detail.luminance_noise import reduce_luminance
# PixelStudio | Detail / Noise Reduction
# Smooth luminance and chroma separately before converting back to RGB.
import numpy as np
import cv2
from pixels import clamp255

# ------------------------------------------------------------------
# Start apply_ycbcr_noise_reduction
# Separate brightness from color in YCbCr so each type of noise can be reduced
# independently.
# ------------------------------------------------------------------
def apply_ycbcr_noise_reduction(rgba: np.ndarray, lum_strength: float, color_strength: float) -> np.ndarray:
    # Read RGBA pixels and lum_strength, color_strength. Return filtered pixels with alpha intact.
    if lum_strength <= 0 and color_strength <= 0:
        return rgba
    out = rgba.copy()
    rgb = out[..., :3]
    ycrcb = cv2.cvtColor(rgb, cv2.COLOR_RGB2YCrCb).astype(np.float32)

    ycrcb = reduce_luminance(ycrcb, lum_strength)

    ycrcb = reduce_chroma(ycrcb, color_strength)

    ycrcb_u8 = clamp255(ycrcb)
    out[..., :3] = cv2.cvtColor(ycrcb_u8, cv2.COLOR_YCrCb2RGB)
    return out
# End apply_ycbcr_noise_reduction
