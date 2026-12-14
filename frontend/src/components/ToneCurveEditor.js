import useTool from "../utils/useTool";
import React, { useRef, useState } from "react";
import { clamp } from "../utils/clamp";

const CHANNELS = [
  { key: "rgb", label: "RGB", color: "#F3F4F6" },
  { key: "r", label: "Red", color: "#EF4444" },
  { key: "g", label: "Green", color: "#22C55E" },
  { key: "b", label: "Blue", color: "#3B82F6" },
];

/**---------------------------------------------------------------
 * ToneCurveEditor()
 * Edit control points and display the curve interpolated by Python.
 *---------------------------------------------------------------*/
export default function ToneCurveEditor({ curve, onChange, onCommit }) {
  const [channel, setChannel] = useState("rgb");
  const [dragIdx, setDragIdx] = useState(null);
  const svgRef = useRef(null);

  const points = curve[channel] || [
    [0, 0],
    [255, 255],
  ];
  const lut = useTool("curve", { points });

  /**---------------------------------------------------------------
   * getCoords()
   * Map the pointer position into tone curve coordinates.
   *---------------------------------------------------------------*/
  const getCoords = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    const x = clamp(((e.clientX - rect.left) / rect.width) * 255, 0, 255);
    const y = clamp(255 - ((e.clientY - rect.top) / rect.height) * 255, 0, 255);
    return [Math.round(x), Math.round(y)];
  };

  /**---------------------------------------------------------------
   * handlePointerDown()
   * Select or add a point to begin editing the curve.
   *---------------------------------------------------------------*/
  const handlePointerDown = (e) => {
    const [cx, cy] = getCoords(e);
    // Check if near an existing point
    let hit = -1;
    let bestDist = 14;
    for (let i = 0; i < points.length; i++) {
      const d = Math.hypot(points[i][0] - cx, points[i][1] - cy);
      if (d < bestDist) {
        bestDist = d;
        hit = i;
      }
    }
    if (hit !== -1) {
      setDragIdx(hit);
      e.currentTarget.setPointerCapture(e.pointerId);
    } else {
      // Add new control point
      const next = [...points, [cx, cy]].sort((a, b) => a[0] - b[0]);
      const newIdx = next.findIndex((p) => p[0] === cx && p[1] === cy);
      onChange({ ...curve, [channel]: next });
      setDragIdx(newIdx);
      e.currentTarget.setPointerCapture(e.pointerId);
    }
  };

  /**---------------------------------------------------------------
   * handlePointerMove()
   * Move the active control point within the graph.
   *---------------------------------------------------------------*/
  const handlePointerMove = (e) => {
    if (dragIdx === null) return;
    const [cx, cy] = getCoords(e);
    const next = points.map((p, idx) => {
      if (idx !== dragIdx) return p;
      const minX = idx === 0 ? 0 : points[idx - 1][0] + 2;
      const maxX = idx === points.length - 1 ? 255 : points[idx + 1][0] - 2;
      return [clamp(cx, minX, maxX), cy];
    });
    onChange({ ...curve, [channel]: next });
  };

  /**---------------------------------------------------------------
   * handlePointerUp()
   * Finish the current curve edit.
   *---------------------------------------------------------------*/
  const handlePointerUp = () => {
    if (dragIdx !== null) {
      setDragIdx(null);
      if (onCommit) onCommit("Tone Curve");
    }
  };

  /**---------------------------------------------------------------
   * handleDoubleClickPoint()
   * Remove an editable curve point on double click.
   *---------------------------------------------------------------*/
  const handleDoubleClickPoint = (idx, e) => {
    e.stopPropagation();
    if (idx === 0 || idx === points.length - 1) return; // keep endpoints
    const next = points.filter((_, i) => i !== idx);
    onChange({ ...curve, [channel]: next });
    if (onCommit) onCommit("Tone Curve Point Removed");
  };

  /**---------------------------------------------------------------
   * resetChannel()
   * Restore the default curve for the selected channel.
   *---------------------------------------------------------------*/
  const resetChannel = () => {
    onChange({
      ...curve,
      [channel]: [
        [0, 0],
        [255, 255],
      ],
    });
    if (onCommit) onCommit(`Reset ${channel.toUpperCase()} Curve`);
  };

  if (!lut) return null;
  // Build SVG polyline path from 256-entry LUT
  let pathD = "";
  for (let x = 0; x < 256; x += 2) {
    const sx = (x / 255) * 200;
    const sy = 200 - (lut[x] / 255) * 200;
    pathD += x === 0 ? `M ${sx} ${sy}` : ` L ${sx} ${sy}`;
  }
  pathD += ` L 200 ${200 - (lut[255] / 255) * 200}`;

  const activeColor = CHANNELS.find((c) => c.key === channel)?.color || "#F3F4F6";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", gap: 4 }}>
          {CHANNELS.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setChannel(c.key)}
              style={{
                padding: "3px 8px",
                fontSize: 11,
                borderRadius: 4,
                border: "1px solid var(--border)",
                background: channel === c.key ? "var(--bg-hover)" : "var(--bg-surface)",
                color: channel === c.key ? c.color : "var(--text-secondary)",
                fontWeight: channel === c.key ? 600 : 400,
                cursor: "pointer",
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="ps-btn"
          style={{ height: 24, fontSize: 11, padding: "0 8px" }}
          onClick={resetChannel}
        >
          Reset Curve
        </button>
      </div>

      <svg
        ref={svgRef}
        viewBox="0 0 200 200"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{
          width: "100%",
          height: 190,
          background: "#101214",
          borderRadius: 6,
          border: "1px solid var(--border)",
          cursor: "crosshair",
          touchAction: "none",
        }}
      >
        {/* Grid */}
        {[50, 100, 150].map((pos) => (
          <g key={pos}>
            <line x1={pos} y1={0} x2={pos} y2={200} stroke="rgba(255,255,255,0.07)" />
            <line x1={0} y1={pos} x2={200} y2={pos} stroke="rgba(255,255,255,0.07)" />
          </g>
        ))}
        {/* Identity diagonal */}
        <line
          x1={0}
          y1={200}
          x2={200}
          y2={0}
          stroke="rgba(255,255,255,0.16)"
          strokeDasharray="4 4"
        />
        {/* Interpolated curve */}
        <path d={pathD} fill="none" stroke={activeColor} strokeWidth={2} />
        {/* Control Points */}
        {points.map((pt, idx) => {
          const cx = (pt[0] / 255) * 200;
          const cy = 200 - (pt[1] / 255) * 200;
          return (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={4.5}
              fill={dragIdx === idx ? "#3B82F6" : "#17191D"}
              stroke={activeColor}
              strokeWidth={2}
              onDoubleClick={(e) => handleDoubleClickPoint(idx, e)}
              style={{ cursor: "grab" }}
            />
          );
        })}
      </svg>
      <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
        Click to add control point • Drag to adjust • Double-click point to remove
      </div>
    </div>
  );
}
