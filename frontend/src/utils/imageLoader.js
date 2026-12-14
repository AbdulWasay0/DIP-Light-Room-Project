import {
  SUPPORTED_FORMATS,
  SUPPORTED_EXTENSIONS,
  createDefaultParams,
  cloneParams,
} from "../types/editorDefaults";
import { uploadImageToBackend } from "./apiClient";

/**---------------------------------------------------------------
 * formatBytes()
 * Display a file size in readable units.
 *---------------------------------------------------------------*/
export function formatBytes(bytes) {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**---------------------------------------------------------------
 * validateImageFile()
 * Check the file type, size and duplicate status before uploading.
 *---------------------------------------------------------------*/
export function validateImageFile(file, existingImages, maxFileSizeMB) {
  if (!file) return { valid: false, reason: "No file provided." };

  const ext = file.name ? `.${file.name.split(".").pop().toLowerCase()}` : "";
  const typeOk =
    SUPPORTED_FORMATS.includes((file.type || "").toLowerCase()) ||
    SUPPORTED_EXTENSIONS.includes(ext);

  if (!typeOk) {
    return {
      valid: false,
      reason: `Unsupported format "${file.name}". Supported: JPG, JPEG, PNG, WebP, BMP.`,
    };
  }

  const maxBytes = (maxFileSizeMB || 25) * 1024 * 1024;
  if (file.size > maxBytes) {
    return {
      valid: false,
      reason: `"${file.name}" (${formatBytes(file.size)}) exceeds the ${maxFileSizeMB} MB limit.`,
    };
  }

  const isDuplicate = existingImages.some(
    (img) =>
      img.name === file.name &&
      img.size === file.size &&
      img.lastModified === file.lastModified
  );
  if (isDuplicate) {
    return {
      valid: false,
      reason: `Duplicate image skipped: "${file.name}" is already in the library.`,
    };
  }

  return { valid: true };
}

/**
 * Uploads the image File to the Python FastAPI backend, which validates, decodes,
 * generates the thumbnail, and stores the original PIL image in memory.
 */
/**---------------------------------------------------------------
 * loadImageRecord()
 * Combine upload metadata and initial editor settings into a gallery entry.
 *---------------------------------------------------------------*/
export async function loadImageRecord(file) {
  const data = await uploadImageToBackend(file);
  const initialParams = createDefaultParams();

  return {
    id: data.id,
    name: data.name,
    format: data.format,
    size: data.size,
    lastModified: file.lastModified || 0,
    width: data.width,
    height: data.height,
    thumbnailUrl: data.thumbnailUrl,
    params: initialParams,
    history: [
      {
        id: `hist_${Date.now()}`,
        label: "Original Imported",
        timestamp: new Date().toLocaleTimeString(),
        params: cloneParams(initialParams),
      },
    ],
    historyIndex: 0,
  };
}
