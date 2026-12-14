import { editor } from "../utils/apiClient";

export const SUPPORTED_FORMATS = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/bmp",
];

export const SUPPORTED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp", ".bmp"];

export const DEFAULT_MAX_FILE_SIZE_MB = 25;

export const HSL_COLOR_RANGES = [
  { key: "red", label: "Red", color: "#EF4444", centerHue: 0 },
  { key: "orange", label: "Orange", color: "#F97316", centerHue: 30 },
  { key: "yellow", label: "Yellow", color: "#EAB308", centerHue: 60 },
  { key: "green", label: "Green", color: "#22C55E", centerHue: 120 },
  { key: "aqua", label: "Aqua", color: "#06B6D4", centerHue: 180 },
  { key: "blue", label: "Blue", color: "#3B82F6", centerHue: 240 },
  { key: "purple", label: "Purple", color: "#A855F7", centerHue: 280 },
  { key: "magenta", label: "Magenta", color: "#EC4899", centerHue: 320 },
];

export const ASPECT_RATIOS = [
  { key: "free", label: "Free", ratio: null },
  { key: "1:1", label: "1:1", ratio: 1 },
  { key: "4:3", label: "4:3", ratio: 4 / 3 },
  { key: "3:2", label: "3:2", ratio: 3 / 2 },
  { key: "16:9", label: "16:9", ratio: 16 / 9 },
  { key: "9:16", label: "9:16", ratio: 9 / 16 },
  { key: "custom", label: "Custom", ratio: null },
];

/**---------------------------------------------------------------
 * createDefaultParams()
 * Return an independent copy of the default settings from Flask.
 *---------------------------------------------------------------*/
export function createDefaultParams() {
  return cloneParams(editor.defaults);
}

/**---------------------------------------------------------------
 * cloneParams()
 * Copy nested settings so later edits cannot overwrite earlier snapshots.
 *---------------------------------------------------------------*/
export function cloneParams(params) {
  return JSON.parse(JSON.stringify(params));
}

/**---------------------------------------------------------------
 * hasEdits()
 * Compare current adjustments with the defaults to detect changes.
 *---------------------------------------------------------------*/
export function hasEdits(params) {
  if (!params) return false;
  const def = createDefaultParams();
  return JSON.stringify(params) !== JSON.stringify(def);
}
