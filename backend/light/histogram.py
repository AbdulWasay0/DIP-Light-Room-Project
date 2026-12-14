# PixelStudio | Light / Histogram
import numpy as np

# ------------------------------------------------------------------
# Start compute_histogram
# Count pixels at each level from 0 to 255 for red, green, blue and luminance.
# The graph shows how often each level occurs.
# ------------------------------------------------------------------
def compute_histogram(rgba: np.ndarray) -> dict:
    # Count RGBA samples by channel and return RGB bins, luminance bins and clipping statistics.
    r = rgba[..., 0].ravel()
    g = rgba[..., 1].ravel()
    b = rgba[..., 2].ravel()
    lum = np.clip(np.rint(0.2126 * r + 0.7152 * g + 0.0722 * b), 0, 255).astype(np.uint8)

    r_hist = np.bincount(r, minlength=256)
    g_hist = np.bincount(g, minlength=256)
    b_hist = np.bincount(b, minlength=256)
    l_hist = np.bincount(lum, minlength=256)

    pixel_count = int(r.size)
    if pixel_count > 0:
        min_int = int(lum.min())
        max_int = int(lum.max())
        shadow_clip = int(np.sum((r <= 2) & (g <= 2) & (b <= 2)))
        high_clip = int(np.sum((r >= 253) & (g >= 253) & (b >= 253)))
        shadow_pct = (shadow_clip / pixel_count) * 100.0
        high_pct = (high_clip / pixel_count) * 100.0
    else:
        min_int, max_int, shadow_pct, high_pct = 0, 0, 0.0, 0.0

    interior_max = max(
        int(r_hist[1:255].max()),
        int(g_hist[1:255].max()),
        int(b_hist[1:255].max()),
        int(l_hist[1:255].max()),
    )
    max_bin = max(
        interior_max,
        int(r_hist[0]), int(g_hist[0]), int(b_hist[0]),
        int(r_hist[255]), int(g_hist[255]), int(b_hist[255]),
        1,
    )

    return {
        "r": r_hist.tolist(),
        "g": g_hist.tolist(),
        "b": b_hist.tolist(),
        "lum": l_hist.tolist(),
        "maxBin": max_bin,
        "pixelCount": pixel_count,
        "minIntensity": min_int,
        "maxIntensity": max_int,
        "shadowClippedPct": round(shadow_pct, 3),
        "highlightClippedPct": round(high_pct, 3),
    }
# End compute_histogram
