# PixelStudio | Color / Grayscale
import numpy as np

# ------------------------------------------------------------------
# Start grayscale
# Blend RGB toward Rec.709 luminance.
# ------------------------------------------------------------------
def grayscale(r, g, b, color):
    # Adjust the r, g, b planes using color. Return three updated planes.
    gray_amt = float(np.clip(float(color.get("grayscale", 0)) / 100.0, 0.0, 1.0))
    if gray_amt > 0.0:
        lum_v = 0.2126 * r + 0.7152 * g + 0.0722 * b
        r = r + (lum_v - r) * gray_amt
        g = g + (lum_v - g) * gray_amt
        b = b + (lum_v - b) * gray_amt
    return r, g, b
# End grayscale
