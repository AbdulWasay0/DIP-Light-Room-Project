import React, { useState } from "react";
import { IconChevron, IconReset } from "./Icons";

/**---------------------------------------------------------------
 * CollapsibleSection()
 * Group controls under a header that expands or hides them.
 *---------------------------------------------------------------*/
export default function CollapsibleSection({
  title,
  defaultOpen = true,
  onReset,
  children,
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="ps-panel-section">
      <div
        className="ps-section-header"
        onClick={() => setOpen((o) => !o)}
        role="button"
        aria-expanded={open}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
      >
        <span>{title}</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {onReset && (
            <button
              type="button"
              className="ps-reset-mini"
              title={`Reset ${title}`}
              onClick={(e) => {
                e.stopPropagation();
                onReset();
              }}
            >
              <IconReset size={12} />
            </button>
          )}
          <IconChevron size={14} rotated={open} />
        </div>
      </div>
      {open && (
        <div className="ps-section-body ps-tool-body" role="region" aria-label={title} tabIndex={0}>
          {children}
        </div>
      )}
    </div>
  );
}
