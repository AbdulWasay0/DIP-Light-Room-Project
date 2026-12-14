import React from "react";
import { IconReset } from "./Icons";

/**---------------------------------------------------------------
 * AdjustmentSlider()
 * Keep a slider and its numeric input connected to the same adjustment.
 *---------------------------------------------------------------*/
export default function AdjustmentSlider({
  label,
  value,
  min,
  max,
  step = 1,
  defaultValue = 0,
  unit = "",
  tooltip = "",
  onChange,
  onCommit,
}) {
  const isModified = Math.abs(value - defaultValue) > 0.0001;

  /**---------------------------------------------------------------
   * handleRange()
   * Pass the dragged slider value to the parent control.
   *---------------------------------------------------------------*/
  const handleRange = (e) => {
    onChange(parseFloat(e.target.value));
  };

  /**---------------------------------------------------------------
   * handleNumber()
   * Read the typed adjustment and enforce its allowed range.
   *---------------------------------------------------------------*/
  const handleNumber = (e) => {
    const parsed = parseFloat(e.target.value);
    if (!Number.isNaN(parsed)) {
      const clamped = Math.min(max, Math.max(min, parsed));
      onChange(clamped);
      if (onCommit) onCommit(clamped);
    }
  };

  /**---------------------------------------------------------------
   * handleReset()
   * Restore this adjustment to its default value.
   *---------------------------------------------------------------*/
  const handleReset = () => {
    onChange(defaultValue);
    if (onCommit) onCommit(defaultValue);
  };

  return (
    <div className="ps-slider-row">
      <div className="ps-slider-head">
        <span className="ps-slider-label" title={tooltip}>
          {label}
        </span>
        <div className="ps-slider-controls">
          <input
            type="number"
            className="ps-num-input"
            min={min}
            max={max}
            step={step}
            value={Number(value.toFixed ? value.toFixed(2) : value)}
            onChange={handleNumber}
            aria-label={label}
          />
          {unit && (
            <span style={{ fontSize: 10, color: "var(--text-muted)" }}>{unit}</span>
          )}
          <button
            type="button"
            className="ps-reset-mini"
            onClick={handleReset}
            disabled={!isModified}
            title={`Reset ${label} to ${defaultValue}`}
            aria-label={`Reset ${label}`}
            style={{ opacity: isModified ? 1 : 0.25 }}
          >
            <IconReset size={12} />
          </button>
        </div>
      </div>
      <input
        type="range"
        className="ps-range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleRange}
        onMouseUp={() => onCommit && onCommit(value)}
        onTouchEnd={() => onCommit && onCommit(value)}
        aria-label={`${label} slider`}
      />
    </div>
  );
}
