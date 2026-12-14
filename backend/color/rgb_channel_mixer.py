# PixelStudio | Color / Rgb Channel Mixer
import numpy as np

# ------------------------------------------------------------------
# Start rgb_channel_mixer
# Multiply each channel by its own gain percentage.
# ------------------------------------------------------------------
def rgb_channel_mixer(r, g, b, color):
    # Adjust the r, g, b planes using color. Return three updated planes.
    r_chan = 1.0 + float(color.get("redChannel", 0)) / 100.0
    g_chan = 1.0 + float(color.get("greenChannel", 0)) / 100.0
    b_chan = 1.0 + float(color.get("blueChannel", 0)) / 100.0
    if r_chan != 1.0 or g_chan != 1.0 or b_chan != 1.0:
        r = np.clip(r * r_chan, 0.0, 255.0)
        g = np.clip(g * g_chan, 0.0, 255.0)
        b = np.clip(b * b_chan, 0.0, 255.0)
    return r, g, b
# End rgb_channel_mixer
