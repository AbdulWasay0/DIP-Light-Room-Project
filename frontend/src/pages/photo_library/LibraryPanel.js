import React from "react";
import CollapsibleSection from "../../components/CollapsibleSection";
import { IconTrash, IconUpload } from "../../components/Icons";
import { formatBytes } from "../../utils/imageLoader";

/**---------------------------------------------------------------
 * LibraryPanel()
 * Show imported photos and let the user select or manage them.
 *---------------------------------------------------------------*/
export default function LibraryPanel({
  images,
  selectedImage,
  onSelectImage,
  onUploadClick,
  onReplaceClick,
  onRemoveImage,
  onClearLibrary,
}) {
  return (
    <CollapsibleSection title={`Photo Library (${images.length})`} defaultOpen>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
        <button type="button" className="ps-btn ps-btn-primary" onClick={onUploadClick}>
          <IconUpload size={13} /> Add Photos
        </button>
        <button
          type="button"
          className="ps-btn ps-btn-surface"
          disabled={!selectedImage}
          onClick={onReplaceClick}
        >
          Replace Active
        </button>
      </div>

      {selectedImage && (
        <div
          style={{
            padding: 8,
            borderRadius: 6,
            background: "var(--bg-sidebar)",
            border: "1px solid var(--border)",
            fontSize: 11.5,
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          <div style={{ fontWeight: 600, color: "var(--text-primary)", wordBreak: "break-all" }}>
            {selectedImage.name}
          </div>
          <div style={{ color: "var(--text-secondary)" }}>
            Dimensions: {selectedImage.width} × {selectedImage.height} px
          </div>
          <div style={{ color: "var(--text-secondary)" }}>
            Format: {selectedImage.format} • Size: {formatBytes(selectedImage.size)}
          </div>
          {selectedImage.params.appliedPreset && (
            <div style={{ color: "var(--accent)" }}>
              Preset: {selectedImage.params.appliedPreset}
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {images.map((img) => (
          <div
            key={img.id}
            onClick={() => onSelectImage(img.id)}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: "5px 7px",
              borderRadius: 6,
              border:
                selectedImage?.id === img.id
                  ? "1px solid var(--accent)"
                  : "1px solid var(--border)",
              background:
                selectedImage?.id === img.id ? "var(--accent-muted)" : "var(--bg-sidebar)",
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
              <img
                src={img.thumbnailUrl}
                alt={img.name}
                style={{ width: 32, height: 24, objectFit: "cover", borderRadius: 3 }}
              />
              <span
                style={{
                  fontSize: 11.5,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {img.name}
              </span>
            </div>
            <button
              type="button"
              className="ps-reset-mini"
              onClick={(e) => {
                e.stopPropagation();
                onRemoveImage(img.id);
              }}
              title="Remove image"
            >
              <IconTrash size={12} />
            </button>
          </div>
        ))}
      </div>

      {images.length > 0 && (
        <button
          type="button"
          className="ps-btn"
          style={{
            background: "rgba(239,68,68,0.12)",
            color: "#EF4444",
            borderColor: "rgba(239,68,68,0.28)",
          }}
          onClick={onClearLibrary}
        >
          Clear Complete Library
        </button>
      )}
    </CollapsibleSection>
  );
}
