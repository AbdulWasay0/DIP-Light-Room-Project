# PixelStudio | Color / Sepia
import numpy as np

# ------------------------------------------------------------------
# Start sepia
# Blend the warm sepia matrix with the incoming channels.
# ------------------------------------------------------------------
def sepia(r, g, b, color):
    # Adjust the r, g, b planes using color. Return three updated planes.
    sepia_amt = float(np.clip(float(color.get("sepia", 0)) / 100.0, 0.0, 1.0))
    if sepia_amt > 0.0:
        sr = np.minimum(255.0, 0.393 * r + 0.769 * g + 0.189 * b)
        sg = np.minimum(255.0, 0.349 * r + 0.686 * g + 0.168 * b)
        sb = np.minimum(255.0, 0.272 * r + 0.534 * g + 0.131 * b)
        r = r + (sr - r) * sepia_amt
        g = g + (sg - g) * sepia_amt
        b = b + (sb - b) * sepia_amt
    return r, g, b
# End sepia
