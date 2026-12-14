import React from "react";
import { IconClose } from "./Icons";

/**---------------------------------------------------------------
 * SettingsModal()
 * Display editor preferences and pass changes to the app.
 *---------------------------------------------------------------*/
export default function SettingsModal({
  settings,
  onUpdate,
  onClearLibrary,
  imageCount,
  onClose,
}) {
  return (
    <div className="ps-modal-backdrop" onClick={onClose}>
      <div className="ps-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>PixelStudio Settings</h3>
          <button type="button" className="ps-btn ps-btn-icon" onClick={onClose}>
            <IconClose size={16} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Maximum Upload File Size (MB): <strong>{settings.maxFileSizeMB} MB</strong>
            </label>
            <input
              type="range"
              className="ps-range"
              min={1}
              max={100}
              value={settings.maxFileSizeMB}
              onChange={(e) =>
                onUpdate({ ...settings, maxFileSizeMB: Number(e.target.value) })
              }
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Interactive Preview Max Dimension: <strong>{settings.previewMaxDim} px</strong>
            </label>
            <input
              type="range"
              className="ps-range"
              min={500}
              max={1800}
              step={100}
              value={settings.previewMaxDim}
              onChange={(e) =>
                onUpdate({ ...settings, previewMaxDim: Number(e.target.value) })
              }
            />
            <span style={{ fontSize: 11, color: "var(--text-muted)" }}>
              Lower values improve real-time slider responsiveness on heavy spatial filters. Full resolution is always used on Export.
            </span>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--border)",
              paddingTop: 12,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Photo Library ({imageCount} image{imageCount === 1 ? "" : "s"})
            </span>
            <button
              type="button"
              className="ps-btn"
              style={{
                background: "rgba(239,68,68,0.15)",
                color: "#EF4444",
                borderColor: "rgba(239,68,68,0.3)",
              }}
              disabled={imageCount === 0}
              onClick={() => {
                onClearLibrary();
                onClose();
              }}
            >
              Clear Photo Library
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
