# PixelStudio | Advanced DIP / Bilateral Filter
import numpy as np
from detail.bilateral_filter import bilateral_filter_rgba

# ------------------------------------------------------------------
# Start bilateral_filter
# Edge-preserving smoothing filter combining spatial proximity and intensity
# similarity.
# ------------------------------------------------------------------
def bilateral_filter(out, settings):
    # w(p,q) = exp(-||p-q||² / 2σ_s²) · exp(-||I(p)-I(q)||² / 2σ_r²)
    # Inputs from the card: sigmaSpace, sigmaColor.
    # Process the working copy out and return RGBA pixels with the original alpha.
    sigma_s = float(np.clip(float(settings.get("sigmaSpace", 2.5)), 1.0, 5.0))
    sigma_c = float(np.clip(float(settings.get("sigmaColor", 35.0)), 5.0, 100.0))
    return bilateral_filter_rgba(out, sigma_s, sigma_c, 100.0)
# End bilateral_filter
