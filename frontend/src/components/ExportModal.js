import React, { useState } from "react";
import { IconClose, IconExport } from "./Icons";
import useTool from "../utils/useTool";

/**---------------------------------------------------------------
 * ExportModal()
 * Collect the output filename, format and quality.
 *---------------------------------------------------------------*/
export default function ExportModal({ image, onClose, onExport }) {
  const baseName = (image?.name || "pixelstudio-image").replace(/\.[^.]+$/, "");
  const [filename, setFilename] = useState(`${baseName}-edited`);
  const [format, setFormat] = useState("image/png");
  const [quality, setQuality] = useState(92);
  const [exporting, setExporting] = useState(false);

  const dims = useTool("geometry", { width: image.width, height: image.height, transform: image.params.transform });
  if (!dims) return null;

  /**---------------------------------------------------------------
   * handleSubmit()
   * Send the chosen export options to the download handler.
   *---------------------------------------------------------------*/
  const handleSubmit = async (e) => {
    e.preventDefault();
    setExporting(true);
    try {
      await onExport({
        filename: filename.trim() || "pixelstudio-export",
        format,
        quality: quality / 100,
      });
      onClose();
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="ps-modal-backdrop" onClick={onClose}>
      <div className="ps-modal" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ fontSize: 15, fontWeight: 600 }}>Export Full-Resolution Image</h3>
          <button type="button" className="ps-btn ps-btn-icon" onClick={onClose}>
            <IconClose size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 12, color: "var(--text-secondary)" }}>Filename</label>
            <input
              type="text"
              className="ps-text-input"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <label style={{ fontSize: 12, color: "var(--text-secondary)" }}>Format</label>
            <select
              className="ps-select"
              value={format}
              onChange={(e) => setFormat(e.target.value)}
            >
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/jpeg">JPEG (Lossy, Smaller Size)</option>
              <option value="image/webp">WebP (Modern Web)</option>
            </select>
          </div>

          {format !== "image/png" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                <span style={{ color: "var(--text-secondary)" }}>Quality</span>
                <span>{quality}%</span>
              </div>
              <input
                type="range"
                className="ps-range"
                min={10}
                max={100}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </div>
          )}

          <div
            style={{
              padding: 10,
              borderRadius: 6,
              background: "var(--bg-main)",
              border: "1px solid var(--border)",
              fontSize: 11.5,
              color: "var(--text-secondary)",
            }}
          >
            Output Dimensions: <strong style={{ color: "var(--text-primary)" }}>{dims.outW} × {dims.outH} px</strong>
            <br />
            All non-destructive adjustments, crops, transforms, and DIP operations will be rendered at full resolution.
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 4 }}>
            <button type="button" className="ps-btn ps-btn-surface" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="ps-btn ps-btn-primary"
              disabled={exporting}
            >
              <IconExport size={14} />
              {exporting ? "Rendering..." : "Export Image"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
