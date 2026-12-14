# Advanced DIP | Dispatch enabled operations in the order chosen on screen.
from advanced_dip.negative import negative
from advanced_dip.logarithmic import logarithmic
from advanced_dip.gamma import gamma
from advanced_dip.threshold import threshold
from advanced_dip.contrast_stretch import contrast_stretch
from advanced_dip.grayscale import grayscale
from advanced_dip.histogram_equalization import histogram_equalization
from advanced_dip.clahe import clahe
from advanced_dip.mean_filter import mean_filter
from advanced_dip.gaussian_filter import gaussian_filter
from advanced_dip.median_filter import median_filter
from advanced_dip.bilateral_filter import bilateral_filter
from advanced_dip.min_filter import min_filter
from advanced_dip.max_filter import max_filter
from advanced_dip.laplacian_sharpening import laplacian_sharpening
from advanced_dip.unsharp_mask import unsharp_mask
from advanced_dip.sobel import sobel
from advanced_dip.prewitt import prewitt
from advanced_dip.roberts import roberts
from advanced_dip.laplacian_edge import laplacian_edge
from advanced_dip.canny import canny
from advanced_dip.erosion import erosion
from advanced_dip.dilation import dilation
from advanced_dip.opening import opening
from advanced_dip.closing import closing
from advanced_dip.morphological_gradient import morphological_gradient
from advanced_dip.noise_gaussian import noise_gaussian
from advanced_dip.noise_salt_pepper import noise_salt_pepper
from advanced_dip.noise_speckle import noise_speckle
from advanced_dip.noise_uniform import noise_uniform
from advanced_dip.noise_poisson import noise_poisson

OPERATIONS = {
    "negative": negative,
    "log": logarithmic,
    "gamma": gamma,
    "threshold": threshold,
    "contrast-stretch": contrast_stretch,
    "grayscale": grayscale,
    "hist-eq": histogram_equalization,
    "clahe": clahe,
    "mean-filter": mean_filter,
    "gaussian-filter": gaussian_filter,
    "median-filter": median_filter,
    "bilateral-filter": bilateral_filter,
    "min-filter": min_filter,
    "max-filter": max_filter,
    "laplacian-filter": laplacian_sharpening,
    "unsharp-mask": unsharp_mask,
    "sobel": sobel,
    "prewitt": prewitt,
    "roberts": roberts,
    "laplacian-edge": laplacian_edge,
    "canny": canny,
    "erosion": erosion,
    "dilation": dilation,
    "opening": opening,
    "closing": closing,
    "morph-gradient": morphological_gradient,
    "noise-gaussian": noise_gaussian,
    "noise-salt-pepper": noise_salt_pepper,
    "noise-speckle": noise_speckle,
    "noise-uniform": noise_uniform,
    "noise-poisson": noise_poisson,
}

# ------------------------------------------------------------------
# Start apply_advanced_operation
# Look up the selected algorithm and run it on a copy. Skip disabled or unknown
# operations.
# ------------------------------------------------------------------
def apply_advanced_operation(rgba, op):
    # A disabled or unknown operation leaves the previous stage untouched.
    # Dispatch the selected op on a copy of rgba and return the resulting pixels.
    if not op or op.get("enabled") is False:
        return rgba
    operation = OPERATIONS.get(op.get("type"))
    if operation is None:
        return rgba
    return operation(rgba.copy(), op.get("params") or {})
# End apply_advanced_operation
