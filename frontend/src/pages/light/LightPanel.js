import React from "react";
import AdjustmentSlider from "../../components/AdjustmentSlider";
import CollapsibleSection from "../../components/CollapsibleSection";
import ToneCurveEditor from "../../components/ToneCurveEditor";
import { createDefaultParams } from "../../types/editorDefaults";

/**---------------------------------------------------------------
 * LightPanel()
 * Display tone sliders and the curve editor for brightness adjustments.
 *---------------------------------------------------------------*/
export default function LightPanel({ params, onChangeParams, onCommit }) {
  const { light, curve } = params;

  /**---------------------------------------------------------------
   * setLight()
   * Update the selected light control and request a preview through the
   * parent.
   *---------------------------------------------------------------*/
  const setLight = (key, val) => {
    onChangeParams({
      ...params,
      light: { ...light, [key]: val },
    });
  };

  /**---------------------------------------------------------------
   * resetLight()
   * Restore default light adjustments.
   *---------------------------------------------------------------*/
  const resetLight = () => {
    onChangeParams({ ...params, light: createDefaultParams().light });
    onCommit("Reset Light");
  };

  return (
    <>
      <CollapsibleSection title="Tone & Exposure" defaultOpen onReset={resetLight}>
        <AdjustmentSlider
          label="Exposure"
          value={light.exposure}
          min={-5}
          max={5}
          step={0.05}
          defaultValue={0}
          unit="EV"
          tooltip="Exposure-based intensity multiplier (2^EV)"
          onChange={(v) => setLight("exposure", v)}
          onCommit={() => onCommit("Exposure")}
        />
        <AdjustmentSlider
          label="Brightness"
          value={light.brightness}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Linear intensity offset"
          onChange={(v) => setLight("brightness", v)}
          onCommit={() => onCommit("Brightness")}
        />
        <AdjustmentSlider
          label="Contrast"
          value={light.contrast}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Expands or compresses tonal separation around midpoint"
          onChange={(v) => setLight("contrast", v)}
          onCommit={() => onCommit("Contrast")}
        />
        <AdjustmentSlider
          label="Highlights"
          value={light.highlights}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Selectively adjusts brighter tonal regions"
          onChange={(v) => setLight("highlights", v)}
          onCommit={() => onCommit("Highlights")}
        />
        <AdjustmentSlider
          label="Shadows"
          value={light.shadows}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Selectively recovers or deepens darker regions"
          onChange={(v) => setLight("shadows", v)}
          onCommit={() => onCommit("Shadows")}
        />
        <AdjustmentSlider
          label="Whites"
          value={light.whites}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Controls the upper white clipping point"
          onChange={(v) => setLight("whites", v)}
          onCommit={() => onCommit("Whites")}
        />
        <AdjustmentSlider
          label="Blacks"
          value={light.blacks}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Controls the lower black point"
          onChange={(v) => setLight("blacks", v)}
          onCommit={() => onCommit("Blacks")}
        />
        <AdjustmentSlider
          label="Gamma"
          value={light.gamma}
          min={0.1}
          max={3.0}
          step={0.05}
          defaultValue={1.0}
          tooltip="Nonlinear power-law intensity transformation"
          onChange={(v) => setLight("gamma", v)}
          onCommit={() => onCommit("Gamma")}
        />
      </CollapsibleSection>

      <CollapsibleSection
        title="Tone Curve"
        defaultOpen
        onReset={() => {
          onChangeParams({ ...params, curve: createDefaultParams().curve });
          onCommit("Reset All Curves");
        }}
      >
        <ToneCurveEditor
          curve={curve}
          onChange={(nextCurve) => onChangeParams({ ...params, curve: nextCurve })}
          onCommit={onCommit}
        />
      </CollapsibleSection>
    </>
  );
}
