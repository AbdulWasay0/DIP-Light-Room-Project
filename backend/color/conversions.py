# PixelStudio | Color / Conversions
# Color. Convert between RGB and hue, saturation and lightness planes.
import numpy as np
from pixels import clamp255

# ------------------------------------------------------------------
# Start _rgb_to_hsl_vec
# Use channel extrema to return hue in degrees and unit saturation and lightness
# planes.
# ------------------------------------------------------------------
def _rgb_to_hsl_vec(rgb_f: np.ndarray):
    """Vectorized RGB [0..1] (H,W,3) -> H [0..360], S [0..1], L [0..1]."""
    r, g, b = rgb_f[..., 0], rgb_f[..., 1], rgb_f[..., 2]
    cmax = np.maximum(np.maximum(r, g), b)
    cmin = np.minimum(np.minimum(r, g), b)
    l = (cmax + cmin) * 0.5
    d = cmax - cmin

    s = np.zeros_like(l)
    nonzero = d > 1e-6
    denom = np.where(l > 0.5, 2.0 - cmax - cmin, cmax + cmin)
    s[nonzero] = d[nonzero] / np.maximum(1e-6, denom[nonzero])

    h = np.zeros_like(l)
    mask_r = nonzero & (cmax == r)
    mask_g = nonzero & (cmax == g) & (~mask_r)
    mask_b = nonzero & (~mask_r) & (~mask_g)

    h[mask_r] = ((g[mask_r] - b[mask_r]) / d[mask_r]) + np.where(g[mask_r] < b[mask_r], 6.0, 0.0)
    h[mask_g] = ((b[mask_g] - r[mask_g]) / d[mask_g]) + 2.0
    h[mask_b] = ((r[mask_b] - g[mask_b]) / d[mask_b]) + 4.0
    h = (h * 60.0) % 360.0
    return h, s, l
# End _rgb_to_hsl_vec


# ------------------------------------------------------------------
# Start _hue_to_rgb_vec
# Interpolate between lower and upper bounds p and q using the wrapped hue
# fraction t.
# ------------------------------------------------------------------
def _hue_to_rgb_vec(p: np.ndarray, q: np.ndarray, t: np.ndarray) -> np.ndarray:
    tt = t % 1.0
    out = p.copy()
    m1 = tt < (1.0 / 6.0)
    m2 = (~m1) & (tt < 0.5)
    m3 = (~m1) & (~m2) & (tt < (2.0 / 3.0))
    out[m1] = p[m1] + (q[m1] - p[m1]) * 6.0 * tt[m1]
    out[m2] = q[m2]
    out[m3] = p[m3] + (q[m3] - p[m3]) * (2.0 / 3.0 - tt[m3]) * 6.0
    return out
# End _hue_to_rgb_vec


# ------------------------------------------------------------------
# Start _hsl_to_rgb_vec
# Turn hue degrees and unit saturation and lightness into three byte channels.
# ------------------------------------------------------------------
def _hsl_to_rgb_vec(h: np.ndarray, s: np.ndarray, l: np.ndarray) -> np.ndarray:
    """Vectorized H [0..360], S [0..1], L [0..1] -> uint8 RGB (H,W,3)."""
    hn = (h % 360.0) / 360.0
    q = np.where(l < 0.5, l * (1.0 + s), l + s - l * s)
    p = 2.0 * l - q
    r = _hue_to_rgb_vec(p, q, hn + 1.0 / 3.0)
    g = _hue_to_rgb_vec(p, q, hn)
    b = _hue_to_rgb_vec(p, q, hn - 1.0 / 3.0)
    achromatic = s <= 1e-6
    r = np.where(achromatic, l, r)
    g = np.where(achromatic, l, g)
    b = np.where(achromatic, l, b)
    rgb = np.stack([r, g, b], axis=-1) * 255.0
    return clamp255(rgb)
# End _hsl_to_rgb_vec


# ------------------------------------------------------------------
# Start _hsl_single_to_rgb
# Convert the grading wheel settings h, s, l into one RGB triplet.
# ------------------------------------------------------------------
def _hsl_single_to_rgb(h: float, s: float, l: float):
    rgb = _hsl_to_rgb_vec(
        np.array([[h]], dtype=np.float32),
        np.array([[s]], dtype=np.float32),
        np.array([[l]], dtype=np.float32),
    )
    return float(rgb[0, 0, 0]), float(rgb[0, 0, 1]), float(rgb[0, 0, 2])
# End _hsl_single_to_rgb
