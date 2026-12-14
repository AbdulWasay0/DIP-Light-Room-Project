# PixelStudio | Color / Color Grading
import numpy as np
from color.conversions import _hsl_single_to_rgb

# ------------------------------------------------------------------
# Start color_grading
# Blend three grading wheels with luminance weights.
# ------------------------------------------------------------------
def color_grading(r, g, b, grading):
    # Adjust the r, g, b planes using grading. Return three updated planes.
    use_grading = any(
        grading.get(z, {}).get("s", 0) != 0 or grading.get(z, {}).get("l", 0) != 0
        for z in ("shadows", "midtones", "highlights")
    )
    if use_grading:
        sh = grading.get("shadows", {})
        mi = grading.get("midtones", {})
        hi = grading.get("highlights", {})
        lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0
        w_sh = np.power(1.0 - lum, 2.0)
        w_hi = np.power(lum, 2.0)
        w_mi = np.clip(1.0 - w_sh - w_hi, 0.0, 1.0)

        s_str = np.clip(float(sh.get("s", 0)) / 100.0, 0.0, 1.0) * 0.45 * w_sh
        m_str = np.clip(float(mi.get("s", 0)) / 100.0, 0.0, 1.0) * 0.40 * w_mi
        h_str = np.clip(float(hi.get("s", 0)) / 100.0, 0.0, 1.0) * 0.45 * w_hi

        gs = _hsl_single_to_rgb(float(sh.get("h", 0)), np.clip(float(sh.get("s", 0)) / 100.0, 0.0, 1.0), 0.5)
        gm = _hsl_single_to_rgb(float(mi.get("h", 0)), np.clip(float(mi.get("s", 0)) / 100.0, 0.0, 1.0), 0.5)
        gh = _hsl_single_to_rgb(float(hi.get("h", 0)), np.clip(float(hi.get("s", 0)) / 100.0, 0.0, 1.0), 0.5)

        l_off = (
            float(sh.get("l", 0)) * w_sh
            + float(mi.get("l", 0)) * w_mi
            + float(hi.get("l", 0)) * w_hi
        ) * 0.6

        r = np.clip(r + (gs[0] - 128.0) * s_str + (gm[0] - 128.0) * m_str + (gh[0] - 128.0) * h_str + l_off, 0.0, 255.0)
        g = np.clip(g + (gs[1] - 128.0) * s_str + (gm[1] - 128.0) * m_str + (gh[1] - 128.0) * h_str + l_off, 0.0, 255.0)
        b = np.clip(b + (gs[2] - 128.0) * s_str + (gm[2] - 128.0) * m_str + (gh[2] - 128.0) * h_str + l_off, 0.0, 255.0)
    return r, g, b
# End color_grading
