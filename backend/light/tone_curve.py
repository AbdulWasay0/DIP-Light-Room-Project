# PixelStudio | Light / Tone Curve
import numpy as np

# ------------------------------------------------------------------
# Start build_curve_lut
# Light. Interpolate control points to map each input level to a new intensity.
# ------------------------------------------------------------------
def build_curve_lut(points) -> np.ndarray:
    # Sort the input point pairs, interpolate smoothly and return a 256-entry tone table.
    """Build a 256-entry uint8 LUT using Fritsch-Carlson monotonic cubic Hermite interpolation."""
    if not points:
        return np.arange(256, dtype=np.uint8)
    sorted_pts = sorted(points, key=lambda p: p[0])
    n = len(sorted_pts)
    if n == 1:
        y = int(np.clip(round(sorted_pts[0][1]), 0, 255))
        return np.full(256, y, dtype=np.uint8)

    xs = [float(np.clip(p[0], 0, 255)) for p in sorted_pts]
    ys = [float(np.clip(p[1], 0, 255)) for p in sorted_pts]

    dxs, ms = [], []
    for i in range(n - 1):
        dx = max(1e-5, xs[i + 1] - xs[i])
        dy = ys[i + 1] - ys[i]
        dxs.append(dx)
        ms.append(dy / dx)

    c1s = [ms[0]]
    for i in range(len(dxs) - 1):
        m, m_next = ms[i], ms[i + 1]
        if m * m_next <= 0:
            c1s.append(0.0)
        else:
            dx, dx_next = dxs[i], dxs[i + 1]
            common = dx + dx_next
            c1s.append((3.0 * common) / ((common + dx_next) / m + (common + dx) / m_next))
    c1s.append(ms[-1])

    c2s, c3s = [], []
    for i in range(len(c1s) - 1):
        c1 = c1s[i]
        m = ms[i]
        inv_dx = 1.0 / dxs[i]
        common = c1 + c1s[i + 1] - m - m
        c2s.append((m - c1 - common) * inv_dx)
        c3s.append(common * inv_dx * inv_dx)

    lut = np.empty(256, dtype=np.uint8)
    seg = 0
    for x in range(256):
        if x <= xs[0]:
            lut[x] = int(np.clip(round(ys[0]), 0, 255))
            continue
        if x >= xs[-1]:
            lut[x] = int(np.clip(round(ys[-1]), 0, 255))
            continue
        while seg < n - 2 and x > xs[seg + 1]:
            seg += 1
        diff = x - xs[seg]
        val = ys[seg] + diff * (c1s[seg] + diff * (c2s[seg] + diff * c3s[seg]))
        lut[x] = int(np.clip(round(val), 0, 255))
    return lut
# End build_curve_lut
