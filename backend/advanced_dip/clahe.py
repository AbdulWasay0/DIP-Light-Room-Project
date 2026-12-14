# PixelStudio | Advanced DIP / Clahe
import numpy as np
import cv2
from pixels import clamp255
from advanced_dip.shared import _to_luminance

# ------------------------------------------------------------------
# Start clahe
# Enhances local contrast in tiles while limiting noise amplification via
# histogram clipping.
# ------------------------------------------------------------------
def clahe(out, settings):
    # Tile CDF with bin clip limit β = clipLimit · (N_tile / 256) + bilinear tile interpolation
    # Inputs from the card: tileGrid, clipLimit.
    # Process the working copy out and return RGBA pixels with the original alpha.
    tiles = int(np.clip(round(float(settings.get("tileGrid", 8))), 2, 16))
    clip_limit = float(np.clip(float(settings.get("clipLimit", 2.5)), 1.0, 10.0))
    gray_u8 = clamp255(_to_luminance(out))
    clahe = cv2.createCLAHE(clipLimit=clip_limit, tileGridSize=(tiles, tiles))
    eq = clahe.apply(gray_u8)
    old_y = np.maximum(1.0, _to_luminance(out))[..., None]
    ratio = eq.astype(np.float32)[..., None] / old_y
    out[..., :3] = clamp255(out[..., :3].astype(np.float32) * ratio)
    return out
# End clahe
