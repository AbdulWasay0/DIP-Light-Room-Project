import React, { useState } from "react";
import CollapsibleSection from "../../components/CollapsibleSection";
import AdjustmentSlider from "../../components/AdjustmentSlider";
import { IconInfo, IconPlus, IconTrash } from "../../components/Icons";
import { editor } from "../../utils/apiClient";

const CATEGORIES = [
  "Intensity Transformations",
  "Histogram Processing",
  "Spatial Filtering",
  "Edge Detection",
  "Morphological Operations",
  "Noise Simulation",
];

/**---------------------------------------------------------------
 * AdvancedDipPanel()
 * Display the Python algorithm catalog and the ordered list of selected
 * operations.
 *---------------------------------------------------------------*/
export default function AdvancedDipPanel({ params, onChangeParams, onCommit }) {
  const [selectedCat, setSelectedCat] = useState(CATEGORIES[0]);
  const [expandedInfoType, setExpandedInfoType] = useState(null);

  const ops = params.advancedOps || [];
  const catalogForCat = editor.catalog.filter((c) => c.category === selectedCat);

  /**---------------------------------------------------------------
   * addOp()
   * Add an operation with its starting parameters.
   *---------------------------------------------------------------*/
  const addOp = (spec) => {
    const newOp = {
      id: `dip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type: spec.type,
      enabled: true,
      params: { ...spec.defaultParams },
    };
    onChangeParams({ ...params, advancedOps: [...ops, newOp] });
    onCommit(`Add DIP: ${spec.name}`);
  };

  /**---------------------------------------------------------------
   * updateOpParam()
   * Change a setting on one operation in the list.
   *---------------------------------------------------------------*/
  const updateOpParam = (opId, key, val, commitLabel = null) => {
    const next = ops.map((o) =>
      o.id === opId ? { ...o, params: { ...o.params, [key]: val } } : o
    );
    onChangeParams({ ...params, advancedOps: next });
    if (commitLabel) onCommit(commitLabel);
  };

  /**---------------------------------------------------------------
   * toggleOp()
   * Enable or skip an operation without removing its settings.
   *---------------------------------------------------------------*/
  const toggleOp = (opId) => {
    const next = ops.map((o) => (o.id === opId ? { ...o, enabled: !o.enabled } : o));
    onChangeParams({ ...params, advancedOps: next });
    onCommit("Toggle DIP Operation");
  };

  /**---------------------------------------------------------------
   * removeOp()
   * Delete the selected operation from the processing sequence.
   *---------------------------------------------------------------*/
  const removeOp = (opId) => {
    const next = ops.filter((o) => o.id !== opId);
    onChangeParams({ ...params, advancedOps: next });
    onCommit("Remove DIP Operation");
  };

  /**---------------------------------------------------------------
   * clearOps()
   * Remove all Advanced DIP operations.
   *---------------------------------------------------------------*/
  const clearOps = () => {
    onChangeParams({ ...params, advancedOps: [] });
    onCommit("Clear DIP Pipeline");
  };

  return (
    <>
      <CollapsibleSection
        title={`Active DIP Pipeline (${ops.length})`}
        defaultOpen
        onReset={ops.length > 0 ? clearOps : null}
      >
        {ops.length === 0 ? (
          <div style={{ fontSize: 11.5, color: "var(--text-muted)", lineHeight: 1.45 }}>
            No active DIP operations. Add algorithms below — you can stack Noise Simulation followed by Spatial Filtering to compare denoising performance.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {ops.map((op, index) => {
              const spec = editor.catalog.find((c) => c.type === op.type);
              if (!spec) return null;
              return (
                <div
                  key={op.id}
                  style={{
                    padding: 8,
                    borderRadius: 6,
                    background: "var(--bg-sidebar)",
                    border: "1px solid var(--border)",
                    display: "flex",
                    flexDirection: "column",
                    gap: 6,
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, fontWeight: 600, cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={op.enabled}
                        onChange={() => toggleOp(op.id)}
                      />
                      <span>
                        {index + 1}. {spec.name}
                      </span>
                    </label>
                    <button
                      type="button"
                      className="ps-reset-mini"
                      onClick={() => removeOp(op.id)}
                      title="Remove operation"
                    >
                      <IconTrash size={13} />
                    </button>
                  </div>

                  {spec.paramControls.map((ctrl) => {
                    const val = op.params[ctrl.key] ?? spec.defaultParams[ctrl.key];
                    if (ctrl.type === "boolean") {
                      return (
                        <label
                          key={ctrl.key}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: 11.5,
                            color: "var(--text-secondary)",
                          }}
                        >
                          <span>{ctrl.label}</span>
                          <input
                            type="checkbox"
                            checked={Boolean(val)}
                            onChange={(e) =>
                              updateOpParam(op.id, ctrl.key, e.target.checked, spec.name)
                            }
                          />
                        </label>
                      );
                    }
                    if (ctrl.type === "select") {
                      return (
                        <div
                          key={ctrl.key}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            fontSize: 11.5,
                          }}
                        >
                          <span style={{ color: "var(--text-secondary)" }}>{ctrl.label}</span>
                          <select
                            className="ps-select"
                            style={{ height: 24, fontSize: 11 }}
                            value={val}
                            onChange={(e) =>
                              updateOpParam(op.id, ctrl.key, e.target.value, spec.name)
                            }
                          >
                            {ctrl.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        </div>
                      );
                    }
                    return (
                      <AdjustmentSlider
                        key={ctrl.key}
                        label={ctrl.label}
                        value={val}
                        min={ctrl.min}
                        max={ctrl.max}
                        step={ctrl.step}
                        defaultValue={spec.defaultParams[ctrl.key]}
                        onChange={(v) => updateOpParam(op.id, ctrl.key, v)}
                        onCommit={() => onCommit(`Adjust ${spec.name}`)}
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>

      <CollapsibleSection title="DIP Algorithm Catalog" defaultOpen>
        <select
          className="ps-select"
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {catalogForCat.map((spec) => {
            const isInfoOpen = expandedInfoType === spec.type;
            return (
              <div
                key={spec.type}
                style={{
                  borderRadius: 6,
                  border: "1px solid var(--border)",
                  background: "var(--bg-sidebar)",
                  padding: "7px 9px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 6 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{spec.name}</span>
                    <span style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                      {spec.imageMode}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 4 }}>
                    <button
                      type="button"
                      className={`ps-btn ps-btn-icon ${isInfoOpen ? "active" : ""}`}
                      style={{ height: 26, width: 26 }}
                      title="Algorithm details & math"
                      onClick={() =>
                        setExpandedInfoType(isInfoOpen ? null : spec.type)
                      }
                    >
                      <IconInfo size={13} />
                    </button>
                    <button
                      type="button"
                      className="ps-btn ps-btn-primary"
                      style={{ height: 26, padding: "0 8px", fontSize: 11 }}
                      onClick={() => addOp(spec)}
                    >
                      <IconPlus size={12} /> Add
                    </button>
                  </div>
                </div>

                {isInfoOpen && (
                  <div
                    style={{
                      marginTop: 8,
                      paddingTop: 8,
                      borderTop: "1px solid var(--border)",
                      fontSize: 11,
                      color: "var(--text-secondary)",
                      display: "flex",
                      flexDirection: "column",
                      gap: 5,
                      lineHeight: 1.45,
                    }}
                  >
                    <div>
                      <strong style={{ color: "var(--text-primary)" }}>Purpose:</strong>{" "}
                      {spec.purpose}
                    </div>
                    <div
                      style={{
                        background: "#101214",
                        padding: "5px 7px",
                        borderRadius: 4,
                        fontFamily: "monospace",
                        fontSize: 10.5,
                        color: "#93C5FD",
                      }}
                    >
                      {spec.formula}
                    </div>
                    <div>
                      <strong style={{ color: "var(--text-primary)" }}>Applications:</strong>{" "}
                      {spec.applications}
                    </div>
                    <div>
                      <strong style={{ color: "var(--text-primary)" }}>Implementation:</strong>{" "}
                      {spec.implementation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CollapsibleSection>
    </>
  );
}
