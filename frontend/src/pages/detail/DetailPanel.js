import React from "react";
import AdjustmentSlider from "../../components/AdjustmentSlider";
import CollapsibleSection from "../../components/CollapsibleSection";
import { createDefaultParams } from "../../types/editorDefaults";

/**---------------------------------------------------------------
 * DetailPanel()
 * Collect sharpening and noise reduction settings.
 *---------------------------------------------------------------*/
export default function DetailPanel({ params, onChangeParams, onCommit }) {
  const { detail } = params;

  /**---------------------------------------------------------------
   * setDetail()
   * Update the selected detail adjustment.
   *---------------------------------------------------------------*/
  const setDetail = (key, val) => {
    onChangeParams({ ...params, detail: { ...detail, [key]: val } });
  };

  /**---------------------------------------------------------------
   * resetDetail()
   * Restore default detail settings.
   *---------------------------------------------------------------*/
  const resetDetail = () => {
    onChangeParams({ ...params, detail: createDefaultParams().detail });
    onCommit("Reset Detail");
  };

  return (
    <>
      <CollapsibleSection title="Sharpening & Unsharp Mask" defaultOpen onReset={resetDetail}>
        <AdjustmentSlider
          label="Sharpen Amount"
          value={detail.sharpenAmount}
          min={0}
          max={150}
          defaultValue={0}
          onChange={(v) => setDetail("sharpenAmount", v)}
          onCommit={() => onCommit("Detail Sharpen")}
        />
        <AdjustmentSlider
          label="Sharpen Radius"
          value={detail.sharpenRadius}
          min={0.5}
          max={3.0}
          step={0.1}
          defaultValue={1.0}
          onChange={(v) => setDetail("sharpenRadius", v)}
          onCommit={() => onCommit("Sharpen Radius")}
        />
        <AdjustmentSlider
          label="Unsharp Mask Amount"
          value={detail.unsharpAmount}
          min={0}
          max={200}
          defaultValue={0}
          tooltip="g = f + k·(f - G_σ*f)"
          onChange={(v) => setDetail("unsharpAmount", v)}
          onCommit={() => onCommit("Unsharp Mask Amount")}
        />
        <AdjustmentSlider
          label="Unsharp Radius (σ)"
          value={detail.unsharpRadius}
          min={0.5}
          max={5.0}
          step={0.1}
          defaultValue={1.5}
          onChange={(v) => setDetail("unsharpRadius", v)}
          onCommit={() => onCommit("Unsharp Radius")}
        />
        <AdjustmentSlider
          label="Unsharp Threshold"
          value={detail.unsharpThreshold}
          min={0}
          max={50}
          defaultValue={0}
          tooltip="Minimum edge difference required to apply sharpening"
          onChange={(v) => setDetail("unsharpThreshold", v)}
          onCommit={() => onCommit("Unsharp Threshold")}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Noise Reduction (Pixel Algorithms)" defaultOpen>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 11.5, color: "var(--text-secondary)" }}>Median Filter Kernel</span>
          <select
            className="ps-select"
            style={{ height: 26, fontSize: 11.5 }}
            value={detail.medianKernel}
            onChange={(e) => {
              setDetail("medianKernel", Number(e.target.value));
              onCommit("Median Filter");
            }}
          >
            <option value={0}>Off</option>
            <option value={3}>3 × 3</option>
            <option value={5}>5 × 5</option>
          </select>
        </div>

        <AdjustmentSlider
          label="Gaussian Noise Reduction"
          value={detail.gaussianNR}
          min={0}
          max={10}
          step={0.5}
          defaultValue={0}
          tooltip="Separable Gaussian smoothing"
          onChange={(v) => setDetail("gaussianNR", v)}
          onCommit={() => onCommit("Gaussian NR")}
        />
        <AdjustmentSlider
          label="Luminance Noise Reduction"
          value={detail.luminanceNR}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Edge-aware smoothing on Y luminance channel"
          onChange={(v) => setDetail("luminanceNR", v)}
          onCommit={() => onCommit("Luminance NR")}
        />
        <AdjustmentSlider
          label="Color Noise Reduction"
          value={detail.colorNR}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Chroma smoothing on Cb/Cr channels to remove color speckles"
          onChange={(v) => setDetail("colorNR", v)}
          onCommit={() => onCommit("Color NR")}
        />
        <AdjustmentSlider
          label="Bilateral Filter Strength"
          value={detail.bilateralStrength}
          min={0}
          max={100}
          defaultValue={0}
          tooltip="Edge-preserving bilateral filtering"
          onChange={(v) => setDetail("bilateralStrength", v)}
          onCommit={() => onCommit("Bilateral Strength")}
        />
        <AdjustmentSlider
          label="Bilateral Range σ_r"
          value={detail.bilateralSigmaColor}
          min={5}
          max={80}
          defaultValue={30}
          onChange={(v) => setDetail("bilateralSigmaColor", v)}
          onCommit={() => onCommit("Bilateral Sigma Color")}
        />
        <AdjustmentSlider
          label="Bilateral Spatial σ_s"
          value={detail.bilateralSigmaSpace}
          min={1}
          max={5}
          step={0.5}
          defaultValue={2}
          onChange={(v) => setDetail("bilateralSigmaSpace", v)}
          onCommit={() => onCommit("Bilateral Sigma Space")}
        />
      </CollapsibleSection>
    </>
  );
}
