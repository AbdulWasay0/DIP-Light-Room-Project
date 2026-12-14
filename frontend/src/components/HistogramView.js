import React, { useEffect, useRef, useState } from "react";

/**---------------------------------------------------------------
 * HistogramView()
 * Plot the intensity counts returned by Python for the selected channels.
 *---------------------------------------------------------------*/
export default function HistogramView({ histogram, originalHistogram }) {
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("rgb"); // 'rgb' | 'lum' | 'r' | 'g' | 'b'
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !histogram) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "#101214";
    ctx.fillRect(0, 0, w, h);

    // Subtle 4x4 grid
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) {
      const gx = (w * i) / 4;
      const gy = (h * i) / 4;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    /**---------------------------------------------------------------
     * drawChannel()
     * Draw one histogram series using the bin counts and graph scale.
     *---------------------------------------------------------------*/
    const drawChannel = (bins, maxVal, fillColor, strokeColor, isOutlineOnly = false) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * w;
        const norm = Math.min(1, bins[i] / maxVal);
        const y = h - norm * (h - 6);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      if (!isOutlineOnly) {
        ctx.fillStyle = fillColor;
        ctx.fill();
      }
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = isOutlineOnly ? 1.2 : 1;
      if (isOutlineOnly) ctx.setLineDash([3, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    const maxBin = histogram.maxBin || 1;

    if (showCompare && originalHistogram) {
      drawChannel(
        originalHistogram.lum,
        originalHistogram.maxBin || 1,
        "transparent",
        "rgba(243, 244, 246, 0.5)",
        true
      );
    }

    if (mode === "rgb") {
      ctx.globalCompositeOperation = "screen";
      drawChannel(histogram.r, maxBin, "rgba(239,68,68,0.45)", "rgba(239,68,68,0.9)");
      drawChannel(histogram.g, maxBin, "rgba(34,197,94,0.45)", "rgba(34,197,94,0.9)");
      drawChannel(histogram.b, maxBin, "rgba(59,130,246,0.45)", "rgba(59,130,246,0.9)");
      ctx.globalCompositeOperation = "source-over";
    } else if (mode === "lum") {
      drawChannel(histogram.lum, maxBin, "rgba(229,231,235,0.35)", "rgba(229,231,235,0.9)");
    } else if (mode === "r") {
      drawChannel(histogram.r, maxBin, "rgba(239,68,68,0.45)", "rgba(239,68,68,0.95)");
    } else if (mode === "g") {
      drawChannel(histogram.g, maxBin, "rgba(34,197,94,0.45)", "rgba(34,197,94,0.95)");
    } else if (mode === "b") {
      drawChannel(histogram.b, maxBin, "rgba(59,130,246,0.45)", "rgba(59,130,246,0.95)");
    }
  }, [histogram, originalHistogram, mode, showCompare]);

  if (!histogram) return null;

  const shadowClip = histogram.shadowClippedPct > 0.1;
  const highClip = histogram.highlightClippedPct > 0.1;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 3 }}>
          {[
            { id: "rgb", label: "RGB" },
            { id: "lum", label: "Lum" },
            { id: "r", label: "R" },
            { id: "g", label: "G" },
            { id: "b", label: "B" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              style={{
                padding: "2px 6px",
                fontSize: 10.5,
                borderRadius: 4,
                border: "1px solid var(--border)",
                background: mode === tab.id ? "var(--accent)" : "var(--bg-surface)",
                color: mode === tab.id ? "#fff" : "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowCompare((s) => !s)}
          title="Overlay original histogram (dashed line)"
          style={{
            padding: "2px 6px",
            fontSize: 10.5,
            borderRadius: 4,
            border: "1px solid var(--border)",
            background: showCompare ? "var(--accent-muted)" : "var(--bg-surface)",
            color: showCompare ? "var(--accent)" : "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          Orig
        </button>
      </div>

      <div style={{ position: "relative", borderRadius: 6, overflow: "hidden", border: "1px solid var(--border)" }}>
        <canvas ref={canvasRef} width={280} height={104} style={{ width: "100%", height: 104, display: "block" }} />
        {/* Shadow & Highlight Clipping Indicators */}
        <span
          title={`Shadow clipping (<=2): ${histogram.shadowClippedPct.toFixed(2)}%`}
          style={{
            position: "absolute",
            top: 5,
            left: 5,
            width: 8,
            height: 8,
            borderRadius: 2,
            background: shadowClip ? "#3B82F6" : "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.3)",
          }}
        />
        <span
          title={`Highlight clipping (>=253): ${histogram.highlightClippedPct.toFixed(2)}%`}
          style={{
            position: "absolute",
            top: 5,
            right: 5,
            width: 8,
            height: 8,
            borderRadius: 2,
            background: highClip ? "#EF4444" : "rgba(255,255,255,0.15)",
            border: "1px solid rgba(255,255,255,0.3)",
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: 10.5,
          color: "var(--text-secondary)",
        }}
      >
        <span>Min: {histogram.minIntensity}</span>
        <span>Shadow Clip: {histogram.shadowClippedPct.toFixed(1)}%</span>
        <span>High Clip: {histogram.highlightClippedPct.toFixed(1)}%</span>
        <span>Max: {histogram.maxIntensity}</span>
      </div>
    </div>
  );
}
