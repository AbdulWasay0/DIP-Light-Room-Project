# PixelStudio | Advanced DIP / Shared
# Advanced DIP. Shared luminance, threshold and neighborhood preparation.
import numpy as np
import cv2
from advanced_dip.otsu import _otsu_threshold
from pixels import clamp255

# ------------------------------------------------------------------
# Start _to_luminance
# Weight the RGB planes of rgba and return floating point luminance.
# ------------------------------------------------------------------
def _to_luminance(rgba: np.ndarray) -> np.ndarray:
    rgb = rgba[..., :3].astype(np.float32)
    return 0.2126 * rgb[..., 0] + 0.7152 * rgb[..., 1] + 0.0722 * rgb[..., 2]
# End _to_luminance


# ------------------------------------------------------------------
# Start _write_gray_to_rgba
# Copy gray values to all three color planes and return RGBA with alpha
# preserved.
# ------------------------------------------------------------------
def _write_gray_to_rgba(rgba: np.ndarray, gray: np.ndarray) -> np.ndarray:
    out = rgba.copy()
    g_u8 = clamp255(gray)
    out[..., 0] = g_u8
    out[..., 1] = g_u8
    out[..., 2] = g_u8
    return out
# End _write_gray_to_rgba




# ------------------------------------------------------------------
# Start _structuring_element
# Select an odd neighborhood size and shape and return the OpenCV kernel.
# ------------------------------------------------------------------
def _structuring_element(shape: str, size: int) -> np.ndarray:
    k = int(np.clip(round(size), 3, 9))
    if k % 2 == 0:
        k += 1
    if shape == "cross":
        return cv2.getStructuringElement(cv2.MORPH_CROSS, (k, k))
    if shape == "disk":
        return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    return cv2.getStructuringElement(cv2.MORPH_RECT, (k, k))
# End _structuring_element


# ------------------------------------------------------------------
# Start morphology_inputs
# Read shape, repetitions and binary mode from p. Return gray pixels, kernel and
# iteration count.
# ------------------------------------------------------------------
def morphology_inputs(out, p):
    k_size = int(np.clip(round(float(p.get("kernelSize", 3))), 3, 9))
    shape = p.get("shape", "square")
    iterations = int(np.clip(round(float(p.get("iterations", 1))), 1, 5))
    se = _structuring_element(shape, k_size)
    buf = clamp255(_to_luminance(out))
    if p.get("binaryMode"):
        t = _otsu_threshold(buf)
        buf = np.where(buf >= t, 255, 0).astype(np.uint8)
    return buf, se, iterations
# End morphology_inputs
