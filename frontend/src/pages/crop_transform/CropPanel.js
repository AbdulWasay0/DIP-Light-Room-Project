import React from "react";
import AdjustmentSlider from "../../components/AdjustmentSlider";
import CollapsibleSection from "../../components/CollapsibleSection";
import { IconCrop, IconFlipH, IconFlipV, IconRotateCCW, IconRotateCW } from "../../components/Icons";
import { ASPECT_RATIOS, createDefaultParams } from "../../types/editorDefaults";
import useTool from "../../utils/useTool";
import { toolRequest } from "../../utils/apiClient";

/**---------------------------------------------------------------
 * CropPanel()
 * Collect rotation, flip, crop and resize settings and show dimensions from
 * Flask.
 *---------------------------------------------------------------*/
export default function CropPanel({
  image,
  params,
  cropMode,
  onToggleCropMode,
  onChangeParams,
  onCommit,
}) {
  const { transform } = params;
  const geometry = { width: image.width, height: image.height, transform };
  const dims = useTool("geometry", geometry);
  const pending = React.useRef(null);
  const [draft, setDraft] = React.useState({});
  const current = React.useRef(transform);
  current.current = transform;
  React.useEffect(() => {
    setDraft({});
    return () => { if (pending.current) pending.current.abort(); };
  }, [image.id]);
  if (!dims) return null;

  /**---------------------------------------------------------------
   * setTransform()
   * Merge a transform change and optionally record it in history.
   *---------------------------------------------------------------*/
  const setTransform = (patch, commitLabel = null) => {
    onChangeParams({ ...params, transform: { ...transform, ...patch } });
    if (commitLabel) onCommit(commitLabel);
  };

  /**---------------------------------------------------------------
   * requestChange()
   * Cancel the previous geometry request and apply only a current response.
   *---------------------------------------------------------------*/
  const requestChange = async (action, label) => {
    if (pending.current) pending.current.abort();
    const controller = new AbortController();
    pending.current = controller;
    try {
      const patch = await toolRequest("geometry", { ...geometry, ...action }, controller.signal);
      if (!controller.signal.aborted && current.current === transform) {
        setTransform(patch, label || controller.commitLabel);
      }
    } catch (error) {
      if (!controller.signal.aborted) console.error(error);
    } finally {
      if (pending.current === controller) pending.current = null;
    }
  };
  /**---------------------------------------------------------------
   * handleAspectSelect()
   * Ask Python for a crop matching the selected ratio.
   *---------------------------------------------------------------*/
  const handleAspectSelect = aspect => requestChange({ aspect }, "Aspect Ratio " + aspect);
  /**---------------------------------------------------------------
   * resize()
   * Display the typed dimension while Python calculates the updated size.
   *---------------------------------------------------------------*/
  const resize = (axis, value) => {
    setDraft({ [axis]: value });
    requestChange({ axis, value });
  };
  /**---------------------------------------------------------------
   * finishResize()
   * Record the resize when the dimension edit finishes.
   *---------------------------------------------------------------*/
  const finishResize = label => {
    setDraft({});
    if (pending.current) pending.current.commitLabel = label;
    else onCommit(label);
  };

  return (
    <>
      <CollapsibleSection
        title="Crop & Aspect Ratio"
        defaultOpen
        onReset={() => {
          onChangeParams({ ...params, transform: createDefaultParams().transform });
          onCommit("Reset Transformations");
        }}
      >
        <button
          type="button"
          className={`ps-btn ${cropMode ? "ps-btn-primary" : "ps-btn-surface"}`}
          style={{ width: "100%" }}
          onClick={onToggleCropMode}
        >
          <IconCrop size={14} />
          {cropMode ? "Finish Interactive Crop" : "Open Interactive Crop Overlay"}
        </button>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
          {ASPECT_RATIOS.map((ar) => (
            <button
              key={ar.key}
              type="button"
              onClick={() => handleAspectSelect(ar.key)}
              style={{
                padding: "4px 8px",
                fontSize: 11,
                borderRadius: 5,
                border:
                  transform.aspectRatio === ar.key
                    ? "1px solid var(--accent)"
                    : "1px solid var(--border)",
                background:
                  transform.aspectRatio === ar.key
                    ? "var(--accent-muted)"
                    : "var(--bg-surface)",
                color: "var(--text-primary)",
                cursor: "pointer",
              }}
            >
              {ar.label}
            </button>
          ))}
        </div>

        {transform.aspectRatio === "custom" && (
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              type="number"
              className="ps-num-input"
              min={1}
              max={100}
              value={transform.customRatioW}
              onChange={(e) =>
                setTransform({ customRatioW: Math.max(1, Number(e.target.value)) })
              }
            />
            <span>:</span>
            <input
              type="number"
              className="ps-num-input"
              min={1}
              max={100}
              value={transform.customRatioH}
              onChange={(e) =>
                setTransform({ customRatioH: Math.max(1, Number(e.target.value)) })
              }
            />
            <button
              type="button"
              className="ps-btn ps-btn-surface"
              style={{ height: 24, fontSize: 11 }}
              onClick={() => handleAspectSelect("custom")}
            >
              Apply Ratio
            </button>
          </div>
        )}
      </CollapsibleSection>

      <CollapsibleSection title="Rotate, Flip & Straighten" defaultOpen>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
          <button
            type="button"
            className="ps-btn ps-btn-surface"
            onClick={() =>
              setTransform(
                { rotate90: (transform.rotate90 + 270) % 360 },
                "Rotate 90° CCW"
              )
            }
          >
            <IconRotateCCW size={14} /> Rotate -90°
          </button>
          <button
            type="button"
            className="ps-btn ps-btn-surface"
            onClick={() =>
              setTransform(
                { rotate90: (transform.rotate90 + 90) % 360 },
                "Rotate 90° CW"
              )
            }
          >
            <IconRotateCW size={14} /> Rotate +90°
          </button>
          <button
            type="button"
            className={`ps-btn ${transform.flipH ? "active" : "ps-btn-surface"}`}
            onClick={() =>
              setTransform({ flipH: !transform.flipH }, "Flip Horizontal")
            }
          >
            <IconFlipH size={14} /> Flip Horiz
          </button>
          <button
            type="button"
            className={`ps-btn ${transform.flipV ? "active" : "ps-btn-surface"}`}
            onClick={() =>
              setTransform({ flipV: !transform.flipV }, "Flip Vertical")
            }
          >
            <IconFlipV size={14} /> Flip Vert
          </button>
        </div>

        <AdjustmentSlider
          label="Straighten / Custom Angle"
          value={transform.straighten}
          min={-45}
          max={45}
          step={0.5}
          defaultValue={0}
          unit="°"
          onChange={(v) => setTransform({ straighten: v })}
          onCommit={() => onCommit("Straighten")}
        />
      </CollapsibleSection>

      <CollapsibleSection title="Image Resizing" defaultOpen={false}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          <div>
            <label style={{ fontSize: 11, color: "var(--text-secondary)" }}>Width (px)</label>
            <input
              type="number"
              className="ps-text-input"
              style={{ width: "100%", marginTop: 3 }}
              value={draft.W ?? transform.resizeW ?? dims.croppedW}
              onChange={(e) => resize("W", e.target.value)}
              onBlur={() => finishResize("Resize Width")}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, color: "var(--text-secondary)" }}>Height (px)</label>
            <input
              type="number"
              className="ps-text-input"
              style={{ width: "100%", marginTop: 3 }}
              value={draft.H ?? transform.resizeH ?? dims.croppedH}
              onChange={(e) => resize("H", e.target.value)}
              onBlur={() => finishResize("Resize Height")}
            />
          </div>
        </div>
        <label
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 11.5,
            color: "var(--text-secondary)",
          }}
        >
          <span>Lock Aspect Ratio</span>
          <input
            type="checkbox"
            checked={Boolean(transform.lockAspect)}
            onChange={(e) => setTransform({ lockAspect: e.target.checked })}
          />
        </label>
        {(transform.resizeW || transform.resizeH) && (
          <button
            type="button"
            className="ps-btn ps-btn-surface"
            onClick={() => setTransform({ resizeW: null, resizeH: null }, "Reset Size")}
          >
            Reset to Original Crop Size ({dims.croppedW}×{dims.croppedH})
          </button>
        )}
      </CollapsibleSection>
    </>
  );
}
