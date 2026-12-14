import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  IconClose,
  IconColor,
  IconCompare,
  IconCpu,
  IconCrop,
  IconDetail,
  IconEffects,
  IconExport,
  IconFullscreen,
  IconHistory,
  IconLibrary,
  IconLight,
  IconLogo,
  IconPlus,
  IconPresets,
  IconRedo,
  IconReset,
  IconSettings,
  IconUndo,
  IconUpload,
  IconZoomIn,
  IconZoomOut,
} from "./components/Icons";
import HistogramView from "./components/HistogramView";
import CropOverlay from "./components/CropOverlay";
import ExportModal from "./components/ExportModal";
import SettingsModal from "./components/SettingsModal";
import LightPanel from "./pages/light/LightPanel";
import ColorPanel from "./pages/color/ColorPanel";
import EffectsPanel from "./pages/effects/EffectsPanel";
import DetailPanel from "./pages/detail/DetailPanel";
import CropPanel from "./pages/crop_transform/CropPanel";
import AdvancedDipPanel from "./pages/advanced_dip/AdvancedDipPanel";
import LibraryPanel from "./pages/photo_library/LibraryPanel";
import PresetsPanel from "./pages/presets/PresetsPanel";
import HistoryPanel from "./pages/editing_history/HistoryPanel";
import {
  ASPECT_RATIOS,
  DEFAULT_MAX_FILE_SIZE_MB,
  cloneParams,
  createDefaultParams,
  hasEdits,
} from "./types/editorDefaults";
import {
  clearImagesOnBackend,
  deleteImageOnBackend,
  exportImageOnBackend,
  processImageOnBackend,
} from "./utils/apiClient";
import {
  formatBytes,
  loadImageRecord,
  validateImageFile,
} from "./utils/imageLoader";

const NAV_ITEMS = [
  { id: "library", label: "Photo Library", Icon: IconLibrary },
  { id: "light", label: "Light", Icon: IconLight },
  { id: "color", label: "Color", Icon: IconColor },
  { id: "effects", label: "Effects", Icon: IconEffects },
  { id: "detail", label: "Detail Enhancement", Icon: IconDetail },
  { id: "crop", label: "Crop & Transform", Icon: IconCrop },
  { id: "advanced", label: "Advanced DIP", Icon: IconCpu },
  { id: "presets", label: "Presets", Icon: IconPresets },
  { id: "history", label: "Editing History", Icon: IconHistory },
];

/**---------------------------------------------------------------
 * App()
 * Coordinate the selected photo, edit history, preview requests and export
 * controls.
 *---------------------------------------------------------------*/
export default function App() {
  const [images, setImages] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [activeNav, setActiveNav] = useState("light");
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  const [compareMode, setCompareMode] = useState(false);
  const [splitPos, setSplitPos] = useState(50);
  const [cropMode, setCropMode] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState({
    maxFileSizeMB: DEFAULT_MAX_FILE_SIZE_MB,
    previewMaxDim: 1100,
  });

  // Zoom & Pan state
  const [zoomMode, setZoomMode] = useState("fit"); // 'fit' | 'custom'
  const [zoomScale, setZoomScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef(null);

  // Drag & Drop + Toasts + Processing state
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [histograms, setHistograms] = useState({ processed: null, original: null });
  const [previewDims, setPreviewDims] = useState({ width: 0, height: 0 });

  const fileInputRef = useRef(null);
  const replaceInputRef = useRef(null);
  const stageRef = useRef(null);
  const processedCanvasRef = useRef(null);
  const originalCanvasRef = useRef(null);

  const selectedImage = useMemo(
    () => images.find((img) => img.id === selectedId) || null,
    [images, selectedId]
  );

  /**---------------------------------------------------------------
   * addToast()
   * Show a temporary message about the result of an action.
   *---------------------------------------------------------------*/
  const addToast = useCallback((message, type = "info") => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  // Cleanup all ObjectURLs on unmount
  useEffect(() => {
    return () => {
      images.forEach((img) => {
        if (img.originalUrl) URL.revokeObjectURL(img.originalUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // File Upload Handler (single or multiple)
  /**---------------------------------------------------------------
   * handleFiles()
   * Validate incoming files and add successful uploads to the gallery.
   *---------------------------------------------------------------*/
  const handleFiles = useCallback(
    async (fileList, replaceTargetId = null) => {
      const files = Array.from(fileList || []);
      if (files.length === 0) return;

      const loaded = [];
      for (const file of files) {
        const validation = validateImageFile(
          file,
          replaceTargetId ? [] : images.concat(loaded),
          settings.maxFileSizeMB
        );
        if (!validation.valid) {
          addToast(validation.reason, "error");
          continue;
        }
        try {
          const rec = await loadImageRecord(file);
          loaded.push(rec);
        } catch (err) {
          addToast(err.message, "error");
        }
      }

      if (loaded.length === 0) return;

      if (replaceTargetId) {
        const replacement = loaded[0];
        setImages((prev) =>
          prev.map((img) => {
            if (img.id !== replaceTargetId) return img;
            if (img.originalUrl) URL.revokeObjectURL(img.originalUrl);
            return replacement;
          })
        );
        setSelectedId(replacement.id);
        addToast(`Replaced image with "${replacement.name}".`, "success");
      } else {
        setImages((prev) => [...prev, ...loaded]);
        setSelectedId(loaded[0].id);
        setZoomMode("fit");
        setPan({ x: 0, y: 0 });
        addToast(
          `Loaded ${loaded.length} image${loaded.length > 1 ? "s" : ""}.`,
          "success"
        );
      }
    },
    [images, settings.maxFileSizeMB, addToast]
  );

  /**---------------------------------------------------------------
   * removeImage()
   * Remove one photo and update the selection.
   *---------------------------------------------------------------*/
  const removeImage = useCallback(
    (id) => {
      deleteImageOnBackend(id);
      setImages((prev) => {
        const idx = prev.findIndex((i) => i.id === id);
        if (idx === -1) return prev;
        const next = prev.filter((i) => i.id !== id);
        if (selectedId === id) {
          if (next.length > 0) {
            const fallback = next[Math.min(idx, next.length - 1)];
            setSelectedId(fallback.id);
          } else {
            setSelectedId(null);
            setHistograms({ processed: null, original: null });
          }
        }
        return next;
      });
      addToast("Removed image from library.");
    },
    [selectedId, addToast]
  );

  /**---------------------------------------------------------------
   * clearLibrary()
   * Clear the gallery and request removal of this browser's stored images.
   *---------------------------------------------------------------*/
  const clearLibrary = useCallback(() => {
    clearImagesOnBackend();
    setImages([]);
    setSelectedId(null);
    setHistograms({ processed: null, original: null });
    addToast("Cleared photo library.");
  }, [addToast]);

  // Update active image parameters (live preview without pushing history yet)
  /**---------------------------------------------------------------
   * updateSelectedParams()
   * Apply new controls to the selected photo without changing the original.
   *---------------------------------------------------------------*/
  const updateSelectedParams = useCallback(
    (nextParams) => {
      if (!selectedId) return;
      setImages((prev) =>
        prev.map((img) =>
          img.id === selectedId ? { ...img, params: nextParams } : img
        )
      );
    },
    [selectedId]
  );

  // Commit current params to per-image Undo/Redo history
  /**---------------------------------------------------------------
   * commitHistory()
   * Save a labeled edit so the user can return to it later.
   *---------------------------------------------------------------*/
  const commitHistory = useCallback(
    (label, explicitParams = null) => {
      if (!selectedId) return;
      setImages((prev) =>
        prev.map((img) => {
          if (img.id !== selectedId) return img;
          const snapParams = cloneParams(explicitParams || img.params);
          const sliced = img.history.slice(0, img.historyIndex + 1);
          const entry = {
            id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            label,
            timestamp: new Date().toLocaleTimeString(),
            params: snapParams,
          };
          const nextHistory = [...sliced, entry];
          return {
            ...img,
            params: snapParams,
            history: nextHistory,
            historyIndex: nextHistory.length - 1,
          };
        })
      );
    },
    [selectedId]
  );

  /**---------------------------------------------------------------
   * handleUndo()
   * Restore the previous set of adjustments.
   *---------------------------------------------------------------*/
  const handleUndo = useCallback(() => {
    if (!selectedImage || selectedImage.historyIndex <= 0) return;
    const nextIdx = selectedImage.historyIndex - 1;
    const restored = cloneParams(selectedImage.history[nextIdx].params);
    setImages((prev) =>
      prev.map((img) =>
        img.id === selectedImage.id
          ? { ...img, params: restored, historyIndex: nextIdx }
          : img
      )
    );
  }, [selectedImage]);

  /**---------------------------------------------------------------
   * handleRedo()
   * Move forward to the next saved edit.
   *---------------------------------------------------------------*/
  const handleRedo = useCallback(() => {
    if (
      !selectedImage ||
      selectedImage.historyIndex >= selectedImage.history.length - 1
    )
      return;
    const nextIdx = selectedImage.historyIndex + 1;
    const restored = cloneParams(selectedImage.history[nextIdx].params);
    setImages((prev) =>
      prev.map((img) =>
        img.id === selectedImage.id
          ? { ...img, params: restored, historyIndex: nextIdx }
          : img
      )
    );
  }, [selectedImage]);

  /**---------------------------------------------------------------
   * handleJumpHistory()
   * Restore the settings at a selected history entry.
   *---------------------------------------------------------------*/
  const handleJumpHistory = useCallback(
    (idx) => {
      if (!selectedImage) return;
      const restored = cloneParams(selectedImage.history[idx].params);
      setImages((prev) =>
        prev.map((img) =>
          img.id === selectedImage.id
            ? { ...img, params: restored, historyIndex: idx }
            : img
        )
      );
    },
    [selectedImage]
  );

  /**---------------------------------------------------------------
   * handleResetAll()
   * Restore the default controls for the current image.
   *---------------------------------------------------------------*/
  const handleResetAll = useCallback(() => {
    if (!selectedImage) return;
    const fresh = createDefaultParams();
    updateSelectedParams(fresh);
    commitHistory("Reset All Adjustments", fresh);
    addToast("All adjustments reset to original.");
  }, [selectedImage, updateSelectedParams, commitHistory, addToast]);

  /**---------------------------------------------------------------
   * handleApplyPreset()
   * Apply the selected preset settings prepared by Python.
   *---------------------------------------------------------------*/
  const handleApplyPreset = useCallback(
    (preset) => {
      if (!selectedImage) return;
      const base = cloneParams(preset.params);
      updateSelectedParams(base);
      commitHistory(`Preset: ${preset.name}`, base);
      addToast(`Applied preset "${preset.name}".`, "success");
    },
    [selectedImage, updateSelectedParams, commitHistory, addToast]
  );

  // Keyboard shortcuts for Undo / Redo
  useEffect(() => {
    /**---------------------------------------------------------------
     * onKey()
     * Map keyboard shortcuts to editor actions.
     *---------------------------------------------------------------*/
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        if (e.shiftKey) {
          e.preventDefault();
          handleRedo();
        } else {
          e.preventDefault();
          handleUndo();
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleUndo, handleRedo]);

  // Real-Time Non-Destructive Pipeline Rendering via Python Backend
  /**---------------------------------------------------------------
   * useEffect() - Live preview
   * Delay preview requests during rapid edits and cancel outdated work.
   *---------------------------------------------------------------*/
  useEffect(() => {
    if (!selectedImage) return;
    const controller = new AbortController();
    let cancelled = false;
    setIsProcessing(true);

    /**---------------------------------------------------------------
     * drawDataUrlToCanvas()
     * Decode a preview URL and draw the result on the target canvas.
     *---------------------------------------------------------------*/
    const drawDataUrlToCanvas = (dataUrl, canvasEl) =>
      new Promise((resolve) => {
        if (!dataUrl || !canvasEl) {
          resolve();
          return;
        }
        const img = new Image();
        img.onload = () => {
          if (!cancelled) {
            canvasEl.width = img.naturalWidth;
            canvasEl.height = img.naturalHeight;
            const ctx = canvasEl.getContext("2d");
            ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
            ctx.drawImage(img, 0, 0);
          }
          resolve();
        };
        img.onerror = () => resolve();
        img.src = dataUrl;
      });

    const timerId = setTimeout(async () => {
      try {
        const result = await processImageOnBackend(
          selectedImage.id,
          selectedImage.params,
          {
            maxPreviewDim: settings.previewMaxDim,
            skipCrop: cropMode,
            compareMode,
          },
          controller.signal
        );
        if (cancelled) return;

        await drawDataUrlToCanvas(result.imageDataUrl, processedCanvasRef.current);
        if (compareMode && result.originalDataUrl) {
          await drawDataUrlToCanvas(result.originalDataUrl, originalCanvasRef.current);
        }

        if (!cancelled) {
          setPreviewDims({ width: result.width, height: result.height });
          setHistograms({
            processed: result.processedHistogram,
            original: result.originalHistogram,
          });
          setIsProcessing(false);
        }
      } catch (err) {
        if (err.name !== "AbortError" && !cancelled) {
          setIsProcessing(false);
          addToast(err.message || "Python backend processing error.", "error");
        }
      }
    }, 50);

    return () => {
      cancelled = true;
      clearTimeout(timerId);
      controller.abort();
    };
  }, [selectedImage, settings.previewMaxDim, cropMode, compareMode, addToast]);

  // Compute fit-to-screen zoom percentage display
  /**---------------------------------------------------------------
   * computeDisplayZoomPct()
   * Calculate the displayed zoom percentage for the current view.
   *---------------------------------------------------------------*/
  const computeDisplayZoomPct = () => {
    if (!stageRef.current || !previewDims.width || !previewDims.height) return 100;
    if (zoomMode === "custom") return Math.round(zoomScale * 100);
    const rect = stageRef.current.getBoundingClientRect();
    const availW = Math.max(100, rect.width - 40);
    const availH = Math.max(100, rect.height - 40);
    const fitScale = Math.min(availW / previewDims.width, availH / previewDims.height, 1);
    return Math.round(fitScale * 100);
  };

  /**---------------------------------------------------------------
   * handleZoomIn()
   * Increase the preview scale without resizing the exported image.
   *---------------------------------------------------------------*/
  const handleZoomIn = () => {
    const base = zoomMode === "fit" ? computeDisplayZoomPct() / 100 : zoomScale;
    setZoomMode("custom");
    setZoomScale(Math.min(5, +(base * 1.25).toFixed(2)));
  };

  /**---------------------------------------------------------------
   * handleZoomOut()
   * Reduce the preview scale.
   *---------------------------------------------------------------*/
  const handleZoomOut = () => {
    const base = zoomMode === "fit" ? computeDisplayZoomPct() / 100 : zoomScale;
    setZoomMode("custom");
    setZoomScale(Math.max(0.1, +(base * 0.8).toFixed(2)));
  };

  /**---------------------------------------------------------------
   * handleFitScreen()
   * Fit the preview inside the available space.
   *---------------------------------------------------------------*/
  const handleFitScreen = () => {
    setZoomMode("fit");
    setPan({ x: 0, y: 0 });
  };

  /**---------------------------------------------------------------
   * handleActualSize()
   * Show the image at 100 percent zoom.
   *---------------------------------------------------------------*/
  const handleActualSize = () => {
    setZoomMode("custom");
    setZoomScale(1);
    setPan({ x: 0, y: 0 });
  };

  /**---------------------------------------------------------------
   * handleFullscreen()
   * Toggle the fullscreen view.
   *---------------------------------------------------------------*/
  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  // Full-resolution export handler via Python Backend
  /**---------------------------------------------------------------
   * handleExport()
   * Request the processed file from Flask and start the browser download.
   *---------------------------------------------------------------*/
  const handleExport = async ({ filename, format, quality }) => {
    if (!selectedImage) return;
    try {
      const { blob, width, height } = await exportImageOnBackend(
        selectedImage.id,
        selectedImage.params,
        format,
        quality
      );
      const ext = format === "image/png" ? "png" : format === "image/webp" ? "webp" : "jpg";
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${filename}.${ext}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      addToast(`Exported "${filename}.${ext}" (${width}×${height}).`, "success");
    } catch (err) {
      addToast(err.message || "Export failed.", "error");
    }
  };

  const activeAspectValue = useMemo(() => {
    if (!selectedImage) return null;
    const key = selectedImage.params.transform.aspectRatio;
    if (key === "custom") {
      return (
        (selectedImage.params.transform.customRatioW || 4) /
        Math.max(1, selectedImage.params.transform.customRatioH || 3)
      );
    }
    const found = ASPECT_RATIOS.find((a) => a.key === key);
    return found ? found.ratio : null;
  }, [selectedImage]);

  /**---------------------------------------------------------------
   * renderRightPanelContent()
   * Display the tools for the active sidebar page.
   *---------------------------------------------------------------*/
  const renderRightPanelContent = () => {
    if (!selectedImage) {
      return (
        <div style={{ padding: 16, color: "var(--text-muted)", fontSize: 12, lineHeight: 1.5 }}>
          Upload or select an image to access Light, Color, Effects, Detail Enhancement, Crop & Transform, and Advanced Digital Image Processing tools.
        </div>
      );
    }

    switch (activeNav) {
      case "library":
        return (
          <LibraryPanel
            images={images}
            selectedImage={selectedImage}
            onSelectImage={(id) => {
              setSelectedId(id);
              setCropMode(false);
            }}
            onUploadClick={() => fileInputRef.current && fileInputRef.current.click()}
            onReplaceClick={() => replaceInputRef.current && replaceInputRef.current.click()}
            onRemoveImage={removeImage}
            onClearLibrary={clearLibrary}
          />
        );
      case "light":
        return (
          <LightPanel
            params={selectedImage.params}
            onChangeParams={updateSelectedParams}
            onCommit={commitHistory}
          />
        );
      case "color":
        return (
          <ColorPanel
            params={selectedImage.params}
            onChangeParams={updateSelectedParams}
            onCommit={commitHistory}
          />
        );
      case "effects":
        return (
          <EffectsPanel
            params={selectedImage.params}
            onChangeParams={updateSelectedParams}
            onCommit={commitHistory}
          />
        );
      case "detail":
        return (
          <DetailPanel
            params={selectedImage.params}
            onChangeParams={updateSelectedParams}
            onCommit={commitHistory}
          />
        );
      case "crop":
        return (
          <CropPanel
            image={selectedImage}
            params={selectedImage.params}
            cropMode={cropMode}
            onToggleCropMode={() => setCropMode((c) => !c)}
            onChangeParams={updateSelectedParams}
            onCommit={commitHistory}
          />
        );
      case "advanced":
        return (
          <AdvancedDipPanel
            params={selectedImage.params}
            onChangeParams={updateSelectedParams}
            onCommit={commitHistory}
          />
        );
      case "presets":
        return (
          <PresetsPanel
            activePreset={selectedImage.params.appliedPreset}
            onApplyPreset={handleApplyPreset}
            onResetAll={handleResetAll}
          />
        );
      case "history":
        return (
          <HistoryPanel
            history={selectedImage.history}
            historyIndex={selectedImage.historyIndex}
            onJumpHistory={handleJumpHistory}
          />
        );
      default:
        return null;
    }
  };

  const canUndo = Boolean(selectedImage && selectedImage.historyIndex > 0);
  const canRedo = Boolean(
    selectedImage && selectedImage.historyIndex < selectedImage.history.length - 1
  );

  return (
    <div
      className={`ps-app ${leftCollapsed ? "left-collapsed" : ""} ${
        rightCollapsed ? "right-collapsed" : ""
      }`}
    >
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.bmp,image/jpeg,image/png,image/webp,image/bmp"
        multiple
        style={{ display: "none" }}
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <input
        ref={replaceInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,.bmp,image/jpeg,image/png,image/webp,image/bmp"
        style={{ display: "none" }}
        onChange={(e) => {
          if (selectedId) handleFiles(e.target.files, selectedId);
          e.target.value = "";
        }}
      />

      {/* A. Top Navigation Toolbar */}
      <header className="ps-topbar">
        <div className="ps-brand">
          <IconLogo size={22} />
          <span className="ps-brand-title">PixelStudio</span>
          <span className="ps-brand-badge">DIP Suite</span>
        </div>

        <div className="ps-toolbar-group">
          <button
            type="button"
            className="ps-btn ps-btn-surface"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
            title="Upload single or multiple images"
          >
            <IconUpload size={14} /> Upload
          </button>

          <div className="ps-toolbar-divider" />

          <button
            type="button"
            className="ps-btn ps-btn-icon"
            disabled={!canUndo}
            onClick={handleUndo}
            title="Undo (Ctrl+Z)"
          >
            <IconUndo size={15} />
          </button>
          <button
            type="button"
            className="ps-btn ps-btn-icon"
            disabled={!canRedo}
            onClick={handleRedo}
            title="Redo (Ctrl+Y)"
          >
            <IconRedo size={15} />
          </button>

          <div className="ps-toolbar-divider" />

          <button
            type="button"
            className={`ps-btn ${compareMode ? "active" : ""}`}
            disabled={!selectedImage}
            onClick={() => setCompareMode((c) => !c)}
            title="Before / After Split Comparison"
          >
            <IconCompare size={14} /> Compare
          </button>

          <button
            type="button"
            className="ps-btn"
            disabled={!selectedImage || !hasEdits(selectedImage.params)}
            onClick={handleResetAll}
            title="Reset all adjustments"
          >
            <IconReset size={14} /> Reset
          </button>

          <button
            type="button"
            className="ps-btn ps-btn-primary"
            disabled={!selectedImage}
            onClick={() => setShowExport(true)}
            title="Export edited image"
          >
            <IconExport size={14} /> Export
          </button>

          <div className="ps-toolbar-divider" />

          <button
            type="button"
            className="ps-btn ps-btn-icon"
            onClick={() => setShowSettings(true)}
            title="Application Settings"
          >
            <IconSettings size={15} />
          </button>
          <button
            type="button"
            className="ps-btn ps-btn-icon"
            onClick={handleFullscreen}
            title="Toggle Fullscreen"
          >
            <IconFullscreen size={15} />
          </button>
        </div>
      </header>

      {/* B. Left Sidebar */}
      <aside className="ps-leftnav">
        <nav className="ps-nav-list" aria-label="Editing Modules">
          {NAV_ITEMS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              className={`ps-nav-item ${activeNav === id ? "active" : ""}`}
              onClick={() => {
                setActiveNav(id);
                if (id !== "crop") setCropMode(false);
              }}
              title={label}
            >
              <Icon size={16} />
              <span className="ps-nav-label">{label}</span>
            </button>
          ))}
        </nav>

        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <button
            type="button"
            className="ps-nav-item"
            onClick={() => setLeftCollapsed((c) => !c)}
            title={leftCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <span className="ps-nav-label">
              {leftCollapsed ? "Expand" : "Collapse Sidebar"}
            </span>
          </button>
        </div>
      </aside>

      {/* C. Central Image Workspace */}
      <main
        className="ps-workspace"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDraggingFiles(true);
        }}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDraggingFiles(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
          }
        }}
      >
        <div
          ref={stageRef}
          className={`ps-canvas-stage ${
            zoomMode === "custom" && !cropMode ? "pannable" : ""
          } ${isPanning ? "panning" : ""}`}
          onWheel={(e) => {
            if (!selectedImage) return;
            if (e.deltaY < 0) handleZoomIn();
            else handleZoomOut();
          }}
          onPointerDown={(e) => {
            if (!selectedImage || cropMode || zoomMode !== "custom") return;
            setIsPanning(true);
            panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!isPanning || !panStartRef.current) return;
            setPan({
              x: e.clientX - panStartRef.current.x,
              y: e.clientY - panStartRef.current.y,
            });
          }}
          onPointerUp={() => setIsPanning(false)}
        >
          {!selectedImage ? (
            <div className={`ps-dropzone ${isDraggingFiles ? "drag-over" : ""}`}>
              <div className="ps-dropzone-icon">
                <IconUpload size={24} />
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 600 }}>
                Drop Images Here to Start Editing
              </h2>
              <p style={{ fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.5 }}>
                Supports single or multiple JPG, JPEG, PNG, WebP, and BMP files.
                Non-destructive pipeline preserves your original images.
              </p>
              <button
                type="button"
                className="ps-btn ps-btn-primary"
                style={{ marginTop: 6, height: 36, padding: "0 18px" }}
                onClick={() => fileInputRef.current && fileInputRef.current.click()}
              >
                <IconUpload size={15} /> Select Images from Computer
              </button>
            </div>
          ) : (
            <div
              style={{
                position: "relative",
                transform:
                  zoomMode === "custom"
                    ? `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`
                    : "none",
                transformOrigin: "center center",
                maxWidth: zoomMode === "fit" ? "calc(100% - 32px)" : "none",
                maxHeight: zoomMode === "fit" ? "calc(100% - 32px)" : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <canvas
                ref={processedCanvasRef}
                style={{
                  display: "block",
                  maxWidth: zoomMode === "fit" ? "100%" : "none",
                  maxHeight: zoomMode === "fit" ? "calc(100vh - 210px)" : "none",
                  objectFit: "contain",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.65)",
                  borderRadius: 2,
                }}
              />

              {compareMode && (
                <>
                  <canvas
                    ref={originalCanvasRef}
                    style={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      clipPath: `inset(0 ${100 - splitPos}% 0 0)`,
                      pointerEvents: "none",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: `${splitPos}%`,
                      width: 2,
                      background: "#3B82F6",
                      pointerEvents: "none",
                    }}
                  />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPos}
                    onChange={(e) => setSplitPos(Number(e.target.value))}
                    aria-label="Before and after split position"
                    style={{
                      position: "absolute",
                      bottom: 12,
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: 220,
                      zIndex: 20,
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      padding: "2px 8px",
                      borderRadius: 4,
                      background: "rgba(16,18,20,0.8)",
                      fontSize: 11,
                    }}
                  >
                    Original
                  </span>
                  <span
                    style={{
                      position: "absolute",
                      top: 10,
                      right: 10,
                      padding: "2px 8px",
                      borderRadius: 4,
                      background: "rgba(59,130,246,0.85)",
                      fontSize: 11,
                    }}
                  >
                    Edited
                  </span>
                </>
              )}

              {cropMode && (
                <CropOverlay
                  crop={selectedImage.params.transform.crop}
                  imageWidth={previewDims.width || selectedImage.width}
                  imageHeight={previewDims.height || selectedImage.height}
                  aspectRatioValue={activeAspectValue}
                  onChange={(nextCrop) =>
                    updateSelectedParams({
                      ...selectedImage.params,
                      transform: { ...selectedImage.params.transform, crop: nextCrop },
                    })
                  }
                  onApply={() => {
                    setCropMode(false);
                    commitHistory("Apply Crop");
                  }}
                  onCancel={() => setCropMode(false)}
                />
              )}
            </div>
          )}

          {isProcessing && selectedImage && (
            <div
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                padding: "4px 10px",
                borderRadius: 6,
                background: "rgba(23,25,29,0.88)",
                border: "1px solid var(--border)",
                fontSize: 11,
                color: "var(--accent)",
              }}
            >
              Processing...
            </div>
          )}
        </div>

        {/* Workspace Status & Zoom Bar */}
        <div className="ps-workspace-statusbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            {selectedImage ? (
              <>
                <span>
                  {selectedImage.width} × {selectedImage.height} px (Original)
                </span>
                <span>•</span>
                <span>{formatBytes(selectedImage.size)}</span>
              </>
            ) : (
              <span>No image selected</span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button
              type="button"
              className="ps-btn ps-btn-icon"
              style={{ height: 24, width: 24 }}
              disabled={!selectedImage}
              onClick={handleZoomOut}
              title="Zoom Out"
            >
              <IconZoomOut size={13} />
            </button>
            <span style={{ minWidth: 44, textAlign: "center", fontVariantNumeric: "tabular-nums" }}>
              {selectedImage ? `${computeDisplayZoomPct()}%` : "—"}
            </span>
            <button
              type="button"
              className="ps-btn ps-btn-icon"
              style={{ height: 24, width: 24 }}
              disabled={!selectedImage}
              onClick={handleZoomIn}
              title="Zoom In"
            >
              <IconZoomIn size={13} />
            </button>
            <button
              type="button"
              className={`ps-btn ${zoomMode === "fit" ? "active" : ""}`}
              style={{ height: 22, padding: "0 7px", fontSize: 11 }}
              disabled={!selectedImage}
              onClick={handleFitScreen}
            >
              Fit
            </button>
            <button
              type="button"
              className={`ps-btn ${zoomMode === "custom" && zoomScale === 1 ? "active" : ""}`}
              style={{ height: 22, padding: "0 7px", fontSize: 11 }}
              disabled={!selectedImage}
              onClick={handleActualSize}
            >
              100%
            </button>
            <button
              type="button"
              className="ps-btn"
              style={{ height: 22, padding: "0 7px", fontSize: 11 }}
              onClick={() => setRightCollapsed((c) => !c)}
            >
              {rightCollapsed ? "Show Panel" : "Hide Panel"}
            </button>
          </div>
        </div>
      </main>

      {/* D. Right Editing Panel */}
      <aside className="ps-rightpanel">
        <div className="ps-right-scroll" role="region" aria-label="Editing tools" tabIndex={0}>
          {selectedImage && (
            <div className="ps-panel-section">
              <div className="ps-section-header" style={{ cursor: "default" }}>
                <span>Real-Time Histogram</span>
                <span className="ps-badge-pill">256-bin</span>
              </div>
              <div className="ps-section-body">
                <HistogramView
                  histogram={histograms.processed}
                  originalHistogram={histograms.original}
                />
              </div>
            </div>
          )}

          {renderRightPanelContent()}
        </div>
      </aside>

      {/* E. Bottom Photo Gallery Filmstrip */}
      <footer className="ps-filmstrip">
        <div className="ps-filmstrip-meta">
          <div style={{ fontSize: 11.5, fontWeight: 600 }}>
            Gallery ({images.length})
          </div>
          <button
            type="button"
            className="ps-btn ps-btn-surface"
            style={{ height: 26, fontSize: 11, padding: "0 8px" }}
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
          >
            <IconPlus size={12} /> Add Images
          </button>
        </div>

        <div className="ps-filmstrip-scroll">
          {images.length === 0 ? (
            <span style={{ fontSize: 11.5, color: "var(--text-muted)" }}>
              No images in library. Click "Add Images" or drag files into the workspace.
            </span>
          ) : (
            images.map((img) => {
              const active = img.id === selectedId;
              const edited = hasEdits(img.params);
              return (
                <div
                  key={img.id}
                  className={`ps-thumb-card ${active ? "active" : ""}`}
                  onClick={() => {
                    setSelectedId(img.id);
                    setCropMode(false);
                  }}
                  title={img.name}
                >
                  <img src={img.thumbnailUrl} alt={img.name} />
                  {edited && (
                    <span
                      className="ps-thumb-edited"
                      title="Image has non-destructive edits"
                    />
                  )}
                  <button
                    type="button"
                    className="ps-thumb-remove"
                    title="Remove image"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(img.id);
                    }}
                  >
                    <IconClose size={11} />
                  </button>
                  <div className="ps-thumb-name">{img.name}</div>
                </div>
              );
            })
          )}
        </div>
      </footer>

      {/* Modals */}
      {showExport && selectedImage && (
        <ExportModal
          image={selectedImage}
          onClose={() => setShowExport(false)}
          onExport={handleExport}
        />
      )}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdate={setSettings}
          onClearLibrary={clearLibrary}
          imageCount={images.length}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Toast Notifications */}
      <div className="ps-toast-stack">
        {toasts.map((t) => (
          <div key={t.id} className={`ps-toast ${t.type}`}>
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
