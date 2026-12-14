# PixelStudio | Advanced DIP / Median Filter
# Nonlinear order-statistic filter that removes impulse (salt-and-pepper) noise while preserving edges.
from detail.median_filter import median_filter_rgba

# Start median_filter
def median_filter(out, settings):
    # g(x,y) = median{ f(x+i, y+j) | (i,j) ∈ W }
    # Inputs from the card: kernelSize.
    # Process the working copy out and return RGBA pixels with the original alpha.
    k = 5 if int(settings.get("kernelSize", 3)) == 5 else 3
    return median_filter_rgba(out, k)
# End median_filter
