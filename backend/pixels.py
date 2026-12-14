import numpy as np

# ------------------------------------------------------------------
# Starts clamp255
#Clips the values in the input array to the range [0, 255] and converts them to unsigned 8-bit integers.
# ------------------------------------------------------------------
def clamp255(arr: np.ndarray) -> np.ndarray:
    # Round arr to the nearest integer and return clipped unsigned byte values.
    return np.clip(np.rint(arr), 0, 255).astype(np.uint8)