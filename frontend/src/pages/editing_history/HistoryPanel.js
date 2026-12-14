import React from "react";
import CollapsibleSection from "../../components/CollapsibleSection";

/**---------------------------------------------------------------
 * HistoryPanel()
 * List saved edits and let the user jump to an earlier state.
 *---------------------------------------------------------------*/
export default function HistoryPanel({ history, historyIndex, onJumpHistory }) {
  return (
    <CollapsibleSection title={`Editing History (${history.length})`} defaultOpen>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {[...history].reverse().map((entry, revIdx) => {
          const actualIdx = history.length - 1 - revIdx;
          const isCurrent = actualIdx === historyIndex;
          const isFuture = actualIdx > historyIndex;
          return (
            <button
              key={entry.id}
              type="button"
              onClick={() => onJumpHistory(actualIdx)}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "6px 8px",
                borderRadius: 5,
                border: isCurrent ? "1px solid var(--accent)" : "1px solid var(--border)",
                background: isCurrent ? "var(--accent-muted)" : "var(--bg-sidebar)",
                color: isFuture ? "var(--text-muted)" : "var(--text-primary)",
                opacity: isFuture ? 0.6 : 1,
                fontSize: 11.5,
                cursor: "pointer",
              }}
            >
              <span>{entry.label}</span>
              <span style={{ fontSize: 10, color: "var(--text-muted)" }}>
                {entry.timestamp}
              </span>
            </button>
          );
        })}
      </div>
    </CollapsibleSection>
  );
}
