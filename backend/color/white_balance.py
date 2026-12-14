# PixelStudio | Color / White Balance
import numpy as np

# ------------------------------------------------------------------
# Start white_balance
# Temperature shifts red and blue oppositely. Tint offsets green.
# ------------------------------------------------------------------
def white_balance(r, g, b, color):
    # Adjust the r, g, b planes using color. Return three updated planes.
    temp_shift = float(color.get("temperature", 0)) * 0.65
    tint_shift = float(color.get("tint", 0)) * 0.55
    if temp_shift != 0.0 or tint_shift != 0.0:
        r = np.clip(r + temp_shift + tint_shift * 0.5, 0.0, 255.0)
        g = np.clip(g - tint_shift * 0.7, 0.0, 255.0)
        b = np.clip(b - temp_shift + tint_shift * 0.5, 0.0, 255.0)
    return r, g, b
# End white_balance
