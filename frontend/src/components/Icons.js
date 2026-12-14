import React from "react";

/**---------------------------------------------------------------
 * Svg()
 * Provide a common SVG frame for the editor icons.
 *---------------------------------------------------------------*/
const Svg = ({ size = 16, children, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

/**---------------------------------------------------------------
 * IconLogo()
 * Draw the Logo icon using SVG.
 *---------------------------------------------------------------*/
export const IconLogo = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" fill="#3B82F6" />
    <circle cx="12" cy="12" r="4.5" stroke="#F3F4F6" strokeWidth="1.8" />
    <circle cx="17.5" cy="6.5" r="1.2" fill="#F3F4F6" />
  </svg>
);

/**---------------------------------------------------------------
 * IconUpload()
 * Draw the Upload icon using SVG.
 *---------------------------------------------------------------*/
export const IconUpload = ({ size }) => (
  <Svg size={size}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconUndo()
 * Draw the Undo icon using SVG.
 *---------------------------------------------------------------*/
export const IconUndo = ({ size }) => (
  <Svg size={size}>
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconRedo()
 * Draw the Redo icon using SVG.
 *---------------------------------------------------------------*/
export const IconRedo = ({ size }) => (
  <Svg size={size}>
    <path d="M21 7v6h-6" />
    <path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3l3 2.7" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconCompare()
 * Draw the Compare icon using SVG.
 *---------------------------------------------------------------*/
export const IconCompare = ({ size }) => (
  <Svg size={size}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="12" y1="3" x2="12" y2="21" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconReset()
 * Draw the Reset icon using SVG.
 *---------------------------------------------------------------*/
export const IconReset = ({ size }) => (
  <Svg size={size}>
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconExport()
 * Draw the Export icon using SVG.
 *---------------------------------------------------------------*/
export const IconExport = ({ size }) => (
  <Svg size={size}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconSettings()
 * Draw the Settings icon using SVG.
 *---------------------------------------------------------------*/
export const IconSettings = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconFullscreen()
 * Draw the Fullscreen icon using SVG.
 *---------------------------------------------------------------*/
export const IconFullscreen = ({ size }) => (
  <Svg size={size}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconLibrary()
 * Draw the Library icon using SVG.
 *---------------------------------------------------------------*/
export const IconLibrary = ({ size }) => (
  <Svg size={size}>
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconLight()
 * Draw the Light icon using SVG.
 *---------------------------------------------------------------*/
export const IconLight = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconColor()
 * Draw the Color icon using SVG.
 *---------------------------------------------------------------*/
export const IconColor = ({ size }) => (
  <Svg size={size}>
    <circle cx="13.5" cy="6.5" r="2.5" />
    <circle cx="17.5" cy="10.5" r="2.5" />
    <circle cx="8.5" cy="7.5" r="2.5" />
    <circle cx="6.5" cy="12.5" r="2.5" />
    <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12c0 2.761 2.239 5 5 5h1.5a1.5 1.5 0 0 1 1.5 1.5c0 .828.672 1.5 1.5 1.5H12z" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconEffects()
 * Draw the Effects icon using SVG.
 *---------------------------------------------------------------*/
export const IconEffects = ({ size }) => (
  <Svg size={size}>
    <path d="M12 3l1.912 5.813a2 2 0 0 0 1.275 1.275L21 12l-5.813 1.912a2 2 0 0 0-1.275 1.275L12 21l-1.912-5.813a2 2 0 0 0-1.275-1.275L3 12l5.813-1.912a2 2 0 0 0 1.275-1.275L12 3z" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconDetail()
 * Draw the Detail icon using SVG.
 *---------------------------------------------------------------*/
export const IconDetail = ({ size }) => (
  <Svg size={size}>
    <polygon points="12 2 2 22 22 22 12 2" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconCrop()
 * Draw the Crop icon using SVG.
 *---------------------------------------------------------------*/
export const IconCrop = ({ size }) => (
  <Svg size={size}>
    <path d="M6 2v14a2 2 0 0 0 2 2h14" />
    <path d="M18 22V8a2 2 0 0 0-2-2H2" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconCpu()
 * Draw the Cpu icon using SVG.
 *---------------------------------------------------------------*/
export const IconCpu = ({ size }) => (
  <Svg size={size}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconPresets()
 * Draw the Presets icon using SVG.
 *---------------------------------------------------------------*/
export const IconPresets = ({ size }) => (
  <Svg size={size}>
    <line x1="4" y1="21" x2="4" y2="14" />
    <line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" />
    <line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" />
    <line x1="9" y1="8" x2="15" y2="8" />
    <line x1="17" y1="16" x2="23" y2="16" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconHistory()
 * Draw the History icon using SVG.
 *---------------------------------------------------------------*/
export const IconHistory = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="9" />
    <polyline points="12 7 12 12 15 15" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconZoomIn()
 * Draw the Zoom In icon using SVG.
 *---------------------------------------------------------------*/
export const IconZoomIn = ({ size }) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconZoomOut()
 * Draw the Zoom Out icon using SVG.
 *---------------------------------------------------------------*/
export const IconZoomOut = ({ size }) => (
  <Svg size={size}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconPlus()
 * Draw the Plus icon using SVG.
 *---------------------------------------------------------------*/
export const IconPlus = ({ size }) => (
  <Svg size={size}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconTrash()
 * Draw the Trash icon using SVG.
 *---------------------------------------------------------------*/
export const IconTrash = ({ size }) => (
  <Svg size={size}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconInfo()
 * Draw the Info icon using SVG.
 *---------------------------------------------------------------*/
export const IconInfo = ({ size }) => (
  <Svg size={size}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8" x2="12.01" y2="8" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconChevron()
 * Draw the Chevron icon using SVG.
 *---------------------------------------------------------------*/
export const IconChevron = ({ size, rotated }) => (
  <Svg size={size} className={rotated ? "icon-rotated" : ""}>
    <polyline points="6 9 12 15 18 9" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconRotateCW()
 * Draw the Rotate CW icon using SVG.
 *---------------------------------------------------------------*/
export const IconRotateCW = ({ size }) => (
  <Svg size={size}>
    <polyline points="23 4 23 10 17 10" />
    <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconRotateCCW()
 * Draw the Rotate CCW icon using SVG.
 *---------------------------------------------------------------*/
export const IconRotateCCW = ({ size }) => (
  <Svg size={size}>
    <polyline points="1 4 1 10 7 10" />
    <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconFlipH()
 * Draw the Flip H icon using SVG.
 *---------------------------------------------------------------*/
export const IconFlipH = ({ size }) => (
  <Svg size={size}>
    <line x1="12" y1="3" x2="12" y2="21" />
    <polyline points="8 7 3 12 8 17" />
    <polyline points="16 7 21 12 16 17" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconFlipV()
 * Draw the Flip V icon using SVG.
 *---------------------------------------------------------------*/
export const IconFlipV = ({ size }) => (
  <Svg size={size}>
    <line x1="3" y1="12" x2="21" y2="12" />
    <polyline points="7 8 12 3 17 8" />
    <polyline points="7 16 12 21 17 16" />
  </Svg>
);

/**---------------------------------------------------------------
 * IconClose()
 * Draw the Close icon using SVG.
 *---------------------------------------------------------------*/
export const IconClose = ({ size }) => (
  <Svg size={size}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </Svg>
);
