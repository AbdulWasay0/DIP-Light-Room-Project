# PixelStudio | Advanced DIP / Gaussian Filter
import numpy as np
from detail.gaussian_filter import gaussian_blur_rgba

# ------------------------------------------------------------------
# Start gaussian_filter
# Applies weighted low-pass smoothing that reduces high-frequency noise more
# naturally than box blur.
# ------------------------------------------------------------------
def gaussian_filter(out, settings):
    # G(x,y) = (1 / 2πσ²) · exp(-(x² + y²) / 2σ²)
    # Inputs from the card: sigma.
    # Process the working copy out and return RGBA pixels with the original alpha.
    sigma = float(np.clip(float(settings.get("sigma", 1.5)), 0.3, 10.0))
    return gaussian_blur_rgba(out, sigma)
# End gaussian_filter
