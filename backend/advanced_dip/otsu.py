# Advanced DIP | Binary Threshold and morphology use the same automatic threshold.
import cv2
import numpy as np

# ------------------------------------------------------------------
# Start _otsu_threshold
# Choose the gray level that best separates dark and bright groups by maximizing
# between-class variance.
# ------------------------------------------------------------------
def _otsu_threshold(gray_u8: np.ndarray) -> int:
    # Use the gray_u8 histogram to return the threshold maximizing between-class variance.
    thresh_val, _ = cv2.threshold(gray_u8, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return int(thresh_val)
# End _otsu_threshold
