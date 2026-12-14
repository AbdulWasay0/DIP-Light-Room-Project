import React from "react";
import AdjustmentSlider from "../../components/AdjustmentSlider";
import CollapsibleSection from "../../components/CollapsibleSection";
import { createDefaultParams } from "../../types/editorDefaults";

/**---------------------------------------------------------------
 * EffectsPanel()
 * Collect visual effects settings for the Python processing pipeline.
 *---------------------------------------------------------------*/
export default function EffectsPanel({ params, onChangeParams, onCommit }) {
  const { effects } = params;

  /**---------------------------------------------------------------
   * setEff()
   * Update the changed effect while retaining other settings.
   *---------------------------------------------------------------*/
  const setEff = (key, val) => {
    onChangeParams({ ...params, effects: { ...effects, [key]: val } });
  };

  /**---------------------------------------------------------------
   * resetEffects()
   * Restore default effect values.
   *---------------------------------------------------------------*/
  const resetEffects = () => {
    onChangeParams({ ...params, effects: createDefaultParams().effects });
    onCommit("Reset Effects");
  };

  return (
    <>
      <CollapsibleSection title="Presence & Local Contrast" defaultOpen onReset={resetEffects}>
        <AdjustmentSlider
          label="Texture"
          value={effects.texture}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="High-frequency local detail enhancement (DoG fine radius)"
          onChange={(v) => setEff("texture", v)}
          onCommit={() => onCommit("Texture")}
        />
        <AdjustmentSlider
          label="Clarity"
          value={effects.clarity}
          min={-100}
          max={100}
          defaultValue={0}
          tooltip="Midtone local contrast enhancement using wide-radius DoG"
          onChange={(v) => setEff("clarity", v)}
          onCommit={() => onCommit("Clarity")}
        />
        <AdjustmentSlider
          label="Dehaze"
          value={effects.dehaze}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Dark Channel Prior approximation for atmospheric haze reduction"
          onChange={(v) => setEff("dehaze", v)}
          onCommit={() => onCommit("Dehaze")}
        />
        <AdjustmentSlider
          label="Sharpening"
          value={effects.sharpening}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Quick edge sharpening via unsharp mask"
          onChange={(v) => setEff("sharpening", v)}
          onCommit={() => onCommit("Effects Sharpening")}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Blur & Optics" defaultOpen>
        <AdjustmentSlider
          label="Gaussian Blur"
          value={effects.gaussianBlur}
          min={0}
          max={20}
          step={0.5}
          defaultValue={0}
          unit="px"
          tooltip="Separable Gaussian low-pass smoothing"
          onChange={(v) => setEff("gaussianBlur", v)}
          onCommit={() => onCommit("Gaussian Blur")}
        />
        <AdjustmentSlider
          label="Lens Blur (Bokeh Sim)"
          value={effects.lensBlur}
          min={0}
          max={20}
          step={1}
          defaultValue={0}
          unit="px"
          tooltip="Circular disc-kernel blur simulation"
          onChange={(v) => setEff("lensBlur", v)}
          onCommit={() => onCommit("Lens Blur")}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Vignette, Grain & Stylize" defaultOpen>
        <AdjustmentSlider
          label="Vignette Amount"
          value={effects.vignetteAmount}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Darkens corners radially"
          onChange={(v) => setEff("vignetteAmount", v)}
          onCommit={() => onCommit("Vignette Amount")}
        />
        <AdjustmentSlider
          label="Vignette Midpoint"
          value={effects.vignetteMidpoint}
          min={0}
          max={100}
          defaultValue={50}
          onChange={(v) => setEff("vignetteMidpoint", v)}
          onCommit={() => onCommit("Vignette Midpoint")}
        />
        <AdjustmentSlider
          label="Vignette Feather"
          value={effects.vignetteFeather}
          min={0}
          max={100}
          defaultValue={50}
          onChange={(v) => setEff("vignetteFeather", v)}
          onCommit={() => onCommit("Vignette Feather")}
        />
        <AdjustmentSlider
          label="Film Grain Amount"
          value={effects.grainAmount}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Deterministic organic film grain overlay"
          onChange={(v) => setEff("grainAmount", v)}
          onCommit={() => onCommit("Grain Amount")}
        />
        <AdjustmentSlider
          label="Grain Size"
          value={effects.grainSize}
          min={1}
          max={5}
          step={1}
          defaultValue={2}
          onChange={(v) => setEff("grainSize", v)}
          onCommit={() => onCommit("Grain Size")}
        />
        <AdjustmentSlider
          label="Grain Roughness"
          value={effects.grainRoughness}
          min={0}
          max={100}
          defaultValue={50}
          onChange={(v) => setEff("grainRoughness", v)}
          onCommit={() => onCommit("Grain Roughness")}
        />
        <AdjustmentSlider
          label="Fade Effect"
          value={effects.fade}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Lifts black point for matte film look"
          onChange={(v) => setEff("fade", v)}
          onCommit={() => onCommit("Fade")}
        />
        <label
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 12,
            color: "var(--text-secondary)",
            cursor: "pointer",
            paddingTop: 4,
          }}
        >
          <span>Invert Colors</span>
          <input
            type="checkbox"
            checked={Boolean(effects.invert)}
            onChange={(e) => {
              setEff("invert", e.target.checked);
              onCommit("Invert Colors");
            }}
          />
        </label>
      </CollapsibleSection>
    </>
  );
}
