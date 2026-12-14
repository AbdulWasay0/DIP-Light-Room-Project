import React, { useRef, useState } from "react";
import { clamp } from "../utils/clamp";

/**
 * Interactive Crop Overlay with draggable region, 4 corner resize handles,
 * rule-of-thirds grid, and aspect ratio enforcement.
 */
/**---------------------------------------------------------------
 * CropOverlay()
 * Draw the crop frame and let the user move or resize it over the preview.
 *---------------------------------------------------------------*/
export default function CropOverlay({
  crop,
  imageWidth,
  imageHeight,
  aspectRatioValue, // null for free, or numeric w/h
  onChange,
  onApply,
  onCancel,
}) {
  const boxRef = useRef(null);
  const [dragState, setDragState] = useState(null);

  /**---------------------------------------------------------------
   * startDrag()
   * Record the active crop handle and initial position.
   *---------------------------------------------------------------*/
  const startDrag = (mode, e) => {
    e.stopPropagation();
    e.preventDefault();
    const rect = boxRef.current.getBoundingClientRect();
    setDragState({
      mode,
      startX: e.clientX,
      startY: e.clientY,
      rect,
      initCrop: { ...crop },
    });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  /**---------------------------------------------------------------
   * handleMove()
   * Update the active control while the pointer is dragged.
   *---------------------------------------------------------------*/
  const handleMove = (e) => {
    if (!dragState) return;
    const { mode, startX, startY, rect, initCrop } = dragState;
    const dx = (e.clientX - startX) / rect.width;
    const dy = (e.clientY - startY) / rect.height;

    const minSize = 0.05;
    let { x, y, w, h } = initCrop;

    if (mode === "move") {
      x = clamp(x + dx, 0, 1 - w);
      y = clamp(y + dy, 0, 1 - h);
    } else {
      let left = x;
      let top = y;
      let right = x + w;
      let bottom = y + h;

      if (mode.includes("l")) left = clamp(left + dx, 0, right - minSize);
      if (mode.includes("r")) right = clamp(right + dx, left + minSize, 1);
      if (mode.includes("t")) top = clamp(top + dy, 0, bottom - minSize);
      if (mode.includes("b")) bottom = clamp(bottom + dy, top + minSize, 1);

      w = right - left;
      h = bottom - top;

      if (aspectRatioValue && imageWidth > 0 && imageHeight > 0) {
        // Maintain (w * imageWidth) / (h * imageHeight) = aspectRatioValue
        const targetNormRatio = aspectRatioValue * (imageHeight / imageWidth);
        if (mode.includes("r") || mode.includes("l")) {
          h = clamp(w / targetNormRatio, minSize, 1 - top);
          w = h * targetNormRatio;
        } else {
          w = clamp(h * targetNormRatio, minSize, 1 - left);
          h = w / targetNormRatio;
        }
        if (left + w > 1) w = 1 - left;
        if (top + h > 1) h = 1 - top;
      }

      x = left;
      y = top;
    }

    onChange({ x, y, w, h });
  };

  /**---------------------------------------------------------------
   * handleUp()
   * Finish the drag and release the active control.
   *---------------------------------------------------------------*/
  const handleUp = () => {
    setDragState(null);
  };

  /**---------------------------------------------------------------
   * pct()
   * Convert a fraction of the image into a CSS percentage.
   *---------------------------------------------------------------*/
  const pct = (v) => `${v * 100}%`;

  return (
    <div
      ref={boxRef}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 15,
        touchAction: "none",
      }}
    >
      {/* Dimmed outside mask */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0,0,0,0.55)",
          pointerEvents: "none",
        }}
      />

      {/* Active Crop Window */}
      <div
        onPointerDown={(e) => startDrag("move", e)}
        style={{
          position: "absolute",
          left: pct(crop.x),
          top: pct(crop.y),
          width: pct(crop.w),
          height: pct(crop.h),
          border: "2px solid #3B82F6",
          boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)",
          cursor: "move",
        }}
      >
        {/* Rule of thirds grid */}
        <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: "33.33%", top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,0.35)" }} />
          <div style={{ position: "absolute", left: "66.66%", top: 0, bottom: 0, width: 1, background: "rgba(255,255,255,0.35)" }} />
          <div style={{ position: "absolute", top: "33.33%", left: 0, right: 0, height: 1, background: "rgba(255,255,255,0.35)" }} />
          <div style={{ position: "absolute", top: "66.66%", left: 0, right: 0, height: 1, background: "rgba(255,255,255,0.35)" }} />
        </div>

        {/* Corner Resize Handles */}
        {[
          { id: "tl", style: { top: -6, left: -6, cursor: "nwse-resize" } },
          { id: "tr", style: { top: -6, right: -6, cursor: "nesw-resize" } },
          { id: "bl", style: { bottom: -6, left: -6, cursor: "nesw-resize" } },
          { id: "br", style: { bottom: -6, right: -6, cursor: "nwse-resize" } },
        ].map((handle) => (
          <div
            key={handle.id}
            onPointerDown={(e) => startDrag(handle.id, e)}
            style={{
              position: "absolute",
              width: 12,
              height: 12,
              background: "#F3F4F6",
              border: "2px solid #3B82F6",
              borderRadius: 2,
              ...handle.style,
            }}
          />
        ))}
      </div>

      {/* Floating Apply / Cancel bar */}
      <div
        style={{
          position: "absolute",
          bottom: 14,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: 8,
          background: "var(--bg-sidebar)",
          padding: "6px 10px",
          borderRadius: 8,
          border: "1px solid var(--border)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
        }}
      >
        <button type="button" className="ps-btn ps-btn-surface" onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className="ps-btn ps-btn-primary" onClick={onApply}>
          Apply Crop
        </button>
      </div>
    </div>
  );
}
