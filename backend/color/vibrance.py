# PixelStudio | Color / Vibrance
import numpy as np

# ------------------------------------------------------------------
# Start vibrance
# Increase weakly saturated colors more than vivid colors.
# ------------------------------------------------------------------
def vibrance(s, vib_adj):
    # Return saturation s lifted in proportion to the unused range and vib_adj.
    if vib_adj != 0.0:
        s = np.clip(s + vib_adj * (1.0 - s) * 0.65, 0.0, 1.0)
    return s
# End vibrance
