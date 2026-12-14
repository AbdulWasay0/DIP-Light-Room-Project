import React, { useState } from "react";
import AdjustmentSlider from "../../components/AdjustmentSlider";
import CollapsibleSection from "../../components/CollapsibleSection";
import ColorWheel from "../../components/ColorWheel";
import { createDefaultParams, HSL_COLOR_RANGES } from "../../types/editorDefaults";

/**---------------------------------------------------------------
 * ColorPanel()
 * Collect white balance, channel, HSL and grading adjustments.
 *---------------------------------------------------------------*/
export default function ColorPanel({ params, onChangeParams, onCommit }) {
  const { color, hsl, grading } = params;
  const [activeHslKey, setActiveHslKey] = useState("red");

  /**---------------------------------------------------------------
   * setColor()
   * Merge the changed color settings into the current edits.
   *---------------------------------------------------------------*/
  const setColor = (key, val) => {
    onChangeParams({ ...params, color: { ...color, [key]: val } });
  };

  /**---------------------------------------------------------------
   * setHsl()
   * Update hue, saturation or lightness for a color band.
   *---------------------------------------------------------------*/
  const setHsl = (rangeKey, prop, val) => {
    onChangeParams({
      ...params,
      hsl: {
        ...hsl,
        [rangeKey]: { ...hsl[rangeKey], [prop]: val },
      },
    });
  };

  /**---------------------------------------------------------------
   * setGrading()
   * Update the grading controls for a tonal range.
   *---------------------------------------------------------------*/
  const setGrading = (zone, val) => {
    onChangeParams({
      ...params,
      grading: { ...grading, [zone]: val },
    });
  };

  const currentHsl = hsl[activeHslKey] || { h: 0, s: 0, l: 0 };

  return (
    <>
      <CollapsibleSection
        title="White Balance & Presence"
        defaultOpen
        onReset={() => {
          onChangeParams({ ...params, color: createDefaultParams().color });
          onCommit("Reset Color");
        }}
      >
        <AdjustmentSlider
          label="Temperature"
          value={color.temperature}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Cool (blue) to Warm (amber) color balance"
          onChange={(v) => setColor("temperature", v)}
          onCommit={() => onCommit("Temperature")}
        />
        <AdjustmentSlider
          label="Tint"
          value={color.tint}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Green to Magenta color balance"
          onChange={(v) => setColor("tint", v)}
          onCommit={() => onCommit("Tint")}
        />
        <AdjustmentSlider
          label="Vibrance"
          value={color.vibrance}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Selectively boosts muted colors more than already saturated colors"
          onChange={(v) => setColor("vibrance", v)}
          onCommit={() => onCommit("Vibrance")}
        />
        <AdjustmentSlider
          label="Saturation"
          value={color.saturation}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Uniformly scales color saturation"
          onChange={(v) => setColor("saturation", v)}
          onCommit={() => onCommit("Saturation")}
        />
        <AdjustmentSlider
          label="Hue Rotation"
          value={color.hue}
          min={-180}
          max={180}
          defaultValue={0}
          unit="°"
          tooltip="Rotates all hues around the color wheel"
          onChange={(v) => setColor("hue", v)}
          onCommit={() => onCommit("Hue Rotation")}
        />
        <AdjustmentSlider
          label="Grayscale"
          value={color.grayscale}
          min={0}
          max={100}
          defaultValue={0}
          unit="%"
          tooltip="Blends toward Rec.709 luminance monochrome"
          onChange={(v) => setColor("grayscale", v)}
          onCommit={() => onCommit("Grayscale")}
        />
        <AdjustmentSlider
          label="Sepia"
          value={color.sepia}
          min={0}
          max={100}
          defaultValue={0}
          unit="%"
          tooltip="Applies warm archival sepia tone matrix"
          onChange={(v) => setColor("sepia", v)}
          onCommit={() => onCommit("Sepia")}
        />
      </CollapsibleSection>

      <CollapsibleSection title="RGB Channel Mixer" defaultOpen={false}>
        <AdjustmentSlider
          label="Red Channel"
          value={color.redChannel}
          min={-100}
          max={100}
          defaultValue={0}
          onChange={(v) => setColor("redChannel", v)}
          onCommit={() => onCommit("Red Channel")}
        />
        <AdjustmentSlider
          label="Green Channel"
          value={color.greenChannel}
          min={-100}
          max={100}
          defaultValue={0}
          onChange={(v) => setColor("greenChannel", v)}
          onCommit={() => onCommit("Green Channel")}
        />
        <AdjustmentSlider
          label="Blue Channel"
          value={color.blueChannel}
          min={-100}
          max={100}
          defaultValue={0}
          onChange={(v) => setColor("blueChannel", v)}
          onCommit={() => onCommit("Blue Channel")}
        />
      </CollapsibleSection>

      <CollapsibleSection
        title="HSL Selective Color"
        defaultOpen={false}
        onReset={() => {
          onChangeParams({ ...params, hsl: createDefaultParams().hsl });
          onCommit("Reset HSL");
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {HSL_COLOR_RANGES.map((range) => {
            const active = activeHslKey === range.key;
            return (
              <button
                key={range.key}
                type="button"
                onClick={() => setActiveHslKey(range.key)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  padding: "4px 7px",
                  borderRadius: 5,
                  border: active ? "1px solid var(--accent)" : "1px solid var(--border)",
                  background: active ? "var(--accent-muted)" : "var(--bg-surface)",
                  color: "var(--text-primary)",
                  fontSize: 11,
                  cursor: "pointer",
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: range.color,
                  }}
                />
                {range.label}
              </button>
            );
          })}
        </div>
        <AdjustmentSlider
          label="Hue"
          value={currentHsl.h}
          min={-100}
          max={100}
          defaultValue={0}
          onChange={(v) => setHsl(activeHslKey, "h", v)}
          onCommit={() => onCommit(`HSL ${activeHslKey} Hue`)}
        />
        <AdjustmentSlider
          label="Saturation"
          value={currentHsl.s}
          min={-100}
          max={100}
          defaultValue={0}
          onChange={(v) => setHsl(activeHslKey, "s", v)}
          onCommit={() => onCommit(`HSL ${activeHslKey} Saturation`)}
        />
        <AdjustmentSlider
          label="Lightness"
          value={currentHsl.l}
          min={-100}
          max={100}
          defaultValue={0}
          onChange={(v) => setHsl(activeHslKey, "l", v)}
          onCommit={() => onCommit(`HSL ${activeHslKey} Lightness`)}
        />
      </CollapsibleSection>

      <CollapsibleSection
        title="Color Grading"
        defaultOpen={false}
        onReset={() => {
          onChangeParams({ ...params, grading: createDefaultParams().grading });
          onCommit("Reset Color Grading");
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <ColorWheel
            label="Shadows"
            value={grading.shadows}
            onChange={(v) => setGrading("shadows", v)}
            onCommit={onCommit}
          />
          <ColorWheel
            label="Midtones"
            value={grading.midtones}
            onChange={(v) => setGrading("midtones", v)}
            onCommit={onCommit}
          />
          <ColorWheel
            label="Highlights"
            value={grading.highlights}
            onChange={(v) => setGrading("highlights", v)}
            onCommit={onCommit}
          />
        </div>
      </CollapsibleSection>
    </>
  );
}
