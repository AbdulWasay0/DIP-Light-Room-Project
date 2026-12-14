import React, { useRef, useState } from "react";
import { clamp } from "../utils/clamp";
import AdjustmentSlider from "./AdjustmentSlider";

/**---------------------------------------------------------------
 * ColorWheel()
 * Select a grading color using the pointer position on the wheel.
 *---------------------------------------------------------------*/
export default function ColorWheel({ label, value, onChange, onCommit }) {
  const wheelRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const size = 112;
  const radius = size / 2 - 4;

  /**---------------------------------------------------------------
   * updateFromPointer()
   * Convert pointer angle and distance into hue and saturation.
   *---------------------------------------------------------------*/
  const updateFromPointer = (e) => {
    const rect = wheelRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    const dist = Math.min(radius, Math.hypot(dx, dy));
    const sat = Math.round((dist / radius) * 100);
    onChange({ ...value, h: Math.round(angle), s: sat });
  };

  /**---------------------------------------------------------------
   * handleDown()
   * Start selecting a color on the wheel.
   *---------------------------------------------------------------*/
  const handleDown = (e) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPointer(e);
  };

  /**---------------------------------------------------------------
   * handleMove()
   * Update the active control while the pointer is dragged.
   *---------------------------------------------------------------*/
  const handleMove = (e) => {
    if (!dragging) return;
    updateFromPointer(e);
  };

  /**---------------------------------------------------------------
   * handleUp()
   * Finish the drag and release the active control.
   *---------------------------------------------------------------*/
  const handleUp = () => {
    if (dragging) {
      setDragging(false);
      if (onCommit) onCommit(`${label} Color Grading`);
    }
  };

  const rad = ((value.h || 0) * Math.PI) / 180;
  const dist = ((clamp(value.s || 0, 0, 100)) / 100) * radius;
  const dotX = size / 2 + Math.cos(rad) * dist;
  const dotY = size / 2 + Math.sin(rad) * dist;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        padding: 8,
        background: "var(--bg-sidebar)",
        borderRadius: 6,
        border: "1px solid var(--border)",
      }}
    >
      <div style={{ width: "100%", display: "flex", justifyContent: "space-between", fontSize: 11.5 }}>
        <span style={{ fontWeight: 600 }}>{label}</span>
        <button
          type="button"
          className="ps-reset-mini"
          onClick={() => {
            onChange({ h: 0, s: 0, l: 0 });
            if (onCommit) onCommit(`Reset ${label}`);
          }}
        >
          Reset
        </button>
      </div>
      <div
        ref={wheelRef}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        style={{
          position: "relative",
          width: size,
          height: size,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, #808080 0%, rgba(128,128,128,0) 72%), conic-gradient(from 90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
          border: "2px solid var(--border)",
          cursor: "crosshair",
          touchAction: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: dotX - 5,
            top: dotY - 5,
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#fff",
            border: "2px solid #101214",
            pointerEvents: "none",
          }}
        />
      </div>
      <div style={{ width: "100%" }}>
        <AdjustmentSlider
          label="Luminance"
          value={value.l || 0}
          min={-50}
          max={50}
          defaultValue={0}
          onChange={(v) => onChange({ ...value, l: v })}
          onCommit={() => onCommit && onCommit(`${label} Luminance`)}
        />
      </div>
    </div>
  );
}
