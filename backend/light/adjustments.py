# PixelStudio | Light / Adjustments
import numpy as np
from pixels import clamp255
from light.exposure import exposure
from light.brightness import brightness
from light.blacks import blacks
from light.whites import whites
from light.shadows import shadows
from light.highlights import highlights
from light.contrast import contrast
from light.gamma import gamma

# ------------------------------------------------------------------
# Start build_light_lut
# Calculate the adjusted value for each of the 256 input levels once. Pixels
# with the same level reuse the same table entry.
# ------------------------------------------------------------------
def build_light_lut(light):
    # Run the Light sliders in processing order and return a 256-entry byte lookup table.
    v = np.arange(256, dtype=np.float32)
    v = exposure(v, light)
    v = brightness(v, light)
    t = np.clip(v / 255.0, 0.0, 1.0)
    t = blacks(t, light)
    t = whites(t, light)
    t = shadows(t, light)
    t = highlights(t, light)
    v = np.clip(t * 255.0, 0.0, 255.0)
    v = contrast(v, light)
    v = np.clip(v, 0.0, 255.0)
    v = gamma(v, light)
    return clamp255(v)
# End build_light_lut
