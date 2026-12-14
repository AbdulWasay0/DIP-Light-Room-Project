from PIL import Image
from detail.gaussian_filter import gaussian_blur_rgba
from detail.median_filter import median_filter_rgba
from detail.bilateral_filter import bilateral_filter_rgba
from detail.unsharp_mask import apply_unsharp_mask
from detail.noise_reduction import apply_ycbcr_noise_reduction
from effects.dehaze import apply_dehaze
from effects.lens_blur import lens_blur_rgba
from effects.local_contrast import apply_texture_and_clarity
from effects.finishing import apply_post_effects
from advanced_dip.operations import apply_advanced_operation
from color.adjustments import apply_light_and_color
from light.histogram import compute_histogram
from crop_transform.geometry import render_transformed_rgba
from detail.sharpening import apply_detail_sharpening
from effects.sharpening import apply_effects_sharpening
from effects.gaussian_blur import apply_effects_gaussian_blur

# ------------------------------------------------------------------
# Start process_image_pipeline
# ------------------------------------------------------------------
def process_image_pipeline(
    pil_img: Image.Image,
    params: dict,
    max_preview_dim: int = 1100,
    skip_crop: bool = False,
    compute_orig_hist: bool = False,
) -> dict:
    # 1. Geometric transformations
    rgba = render_transformed_rgba(
        pil_img,
        params.get("transform", {}), #tilt etc
        max_preview_dim=max_preview_dim, 
        skip_crop=skip_crop,
    )
    h, w = rgba.shape[:2] #hxw
    
    #Computes histogram of the original image if compute_orig_hist is True, otherwise sets orig_hist to None
    orig_hist = compute_histogram(rgba) if compute_orig_hist else None

    # 2 & 3. Light, Brightness and Color adjustments
    rgba = apply_light_and_color(rgba, params)

    # 4. Detail Enhancement & Noise Reduction
    detail = params.get("detail", {})
    
    #Median 
    median_k = int(detail.get("medianKernel", 0) or 0)
    if median_k in (3, 5):
        rgba = median_filter_rgba(rgba, median_k)
    
    #Gaussian Blur
    gauss_nr = float(detail.get("gaussianNR", 0) or 0)
    if gauss_nr > 0:
        rgba = gaussian_blur_rgba(rgba, gauss_nr * 0.4)
    
    #Noise Reduction
    lum_nr = float(detail.get("luminanceNR", 0) or 0)
    col_nr = float(detail.get("colorNR", 0) or 0)
    if lum_nr > 0 or col_nr > 0:
        rgba = apply_ycbcr_noise_reduction(rgba, lum_nr, col_nr)

    # Bilateral Filter (Smoothing images while preserving edges)
    bilat_str = float(detail.get("bilateralStrength", 0) or 0)
    if bilat_str > 0:
        rgba = bilateral_filter_rgba(
            rgba,
            float(detail.get("bilateralSigmaSpace", 2) or 2),
            float(detail.get("bilateralSigmaColor", 30) or 30),
            bilat_str,
        )

    #Unsharp Mask (Enhancing edges and details in the image)
    unsharp_amt = float(detail.get("unsharpAmount", 0) or 0)
    if unsharp_amt > 0:
        rgba = apply_unsharp_mask(
            rgba,
            unsharp_amt,
            float(detail.get("unsharpRadius", 1.5) or 1.5),
            float(detail.get("unsharpThreshold", 0) or 0),
        )

    rgba = apply_detail_sharpening(rgba, detail)

    # 5. Effects
    effects = params.get("effects", {})

    #Dehaze (Reducing haze or fog in the image)
    dehaze = float(effects.get("dehaze", 0) or 0)
    if dehaze > 0:
        rgba = apply_dehaze(rgba, dehaze)

    #Texture and Clarity (Enhancing texture and clarity in the image)
    texture = float(effects.get("texture", 0) or 0)
    clarity = float(effects.get("clarity", 0) or 0)
    if texture != 0 or clarity != 0:
        rgba = apply_texture_and_clarity(rgba, texture, clarity)

    #Apply sharpening effects and Gaussian blur
    rgba = apply_effects_sharpening(rgba, effects)

    rgba = apply_effects_gaussian_blur(rgba, effects)

    #Lens Blur (Simulating the effect of a shallow depth of field)
    lens_blur = float(effects.get("lensBlur", 0) or 0)
    if lens_blur > 0:
        rgba = lens_blur_rgba(rgba, lens_blur * 0.5)

    #effects like invert, fade, vignette, and grain
    if (
        effects.get("invert")
        or float(effects.get("fade", 0) or 0) > 0
        or float(effects.get("vignetteAmount", 0) or 0) > 0
        or float(effects.get("grainAmount", 0) or 0) > 0
    ):
        rgba = apply_post_effects(rgba, effects)

    # 6. Advanced DIP Operations Stack
    #Loop through the advanced operations
    #Like Grayscle, gaussian blur, edge detection, etc. and apply them to the image
    for op in params.get("advancedOps", []) or []:
        rgba = apply_advanced_operation(rgba, op)

    #Compute the histogram of the processed image
    proc_hist = compute_histogram(rgba)

    #returns a dictionary containing the processed image data, its dimensions, and histograms of both the original and processed images
    return {
        "rgba": rgba,
        "width": w,
        "height": h,
        "processedHistogram": proc_hist,
        "originalHistogram": orig_hist,
    }