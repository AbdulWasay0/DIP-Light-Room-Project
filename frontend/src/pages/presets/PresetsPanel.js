import React from "react";
import CollapsibleSection from "../../components/CollapsibleSection";
import { editor } from "../../utils/apiClient";

/**---------------------------------------------------------------
 * PresetsPanel()
 * Present the available looks and pass the chosen preset to the editor.
 *---------------------------------------------------------------*/
export default function PresetsPanel({ activePreset, onApplyPreset, onResetAll }) {
  return (
    <CollapsibleSection title="Curated Presets" defaultOpen onReset={onResetAll}>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {editor.presets.map((preset) => {
          const isActive = activePreset === preset.name;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset)}
              style={{
                textAlign: "left",
                padding: "8px 10px",
                borderRadius: 6,
                border: isActive ? "1px solid var(--accent)" : "1px solid var(--border)",
                background: isActive ? "var(--accent-muted)" : "var(--bg-sidebar)",
                color: "var(--text-primary)",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600 }}>{preset.name}</span>
              <span style={{ fontSize: 11, color: "var(--text-secondary)" }}>
                {preset.description}
              </span>
            </button>
          );
        })}
      </div>
    </CollapsibleSection>
  );
}
