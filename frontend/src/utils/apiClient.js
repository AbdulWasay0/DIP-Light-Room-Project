const API_BASE = process.env.REACT_APP_API_URL || "";

export async function uploadImageToBackend(file) {
  // The editor shell can open before the processing service is available.
  if (!editor.defaults) {
    try {
      await loadEditor();
    } catch {
      throw new Error("Image processing is unavailable. Please try importing again later.");
    }
  }
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API_BASE}/api/images/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) {
    let detail = `Upload failed (${res.status})`;
    try {
      const err = await res.json();
      if (err.detail) detail = err.detail;
    } catch (_) {}
    throw new Error(detail);
  }
  return res.json();
}

export async function processImageOnBackend(
  imageId,
  params,
  { maxPreviewDim = 1100, skipCrop = false, compareMode = false } = {},
  signal
) {
  const res = await fetch(`${API_BASE}/api/images/${imageId}/process`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ params, maxPreviewDim, skipCrop, compareMode }),
    signal,
  });
  if (!res.ok) {
    let detail = `Processing failed (${res.status})`;
    try {
      const err = await res.json();
      if (err.detail) detail = err.detail;
    } catch (_) {}
    throw new Error(detail);
  }
  return res.json();
}

export async function exportImageOnBackend(imageId, params, format, quality) {
  const res = await fetch(`${API_BASE}/api/images/${imageId}/export`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ params, format, quality }),
  });
  if (!res.ok) {
    throw new Error(`Export failed (${res.status})`);
  }
  const outWidth = Number(res.headers.get("X-Output-Width") || 0);
  const outHeight = Number(res.headers.get("X-Output-Height") || 0);
  const blob = await res.blob();
  return { blob, width: outWidth, height: outHeight };
}

export async function deleteImageOnBackend(imageId) {
  try {
    await fetch(`${API_BASE}/api/images/${imageId}`, { method: "DELETE" });
  } catch (_) {}
}

export async function clearImagesOnBackend() {
  try {
    await fetch(`${API_BASE}/api/images`, { method: "DELETE" });
  } catch (_) {}
}

// Load the tool descriptions and complete preset settings once per tab.
export const editor = {};
async function loadEditor() {
  const response = await fetch(API_BASE + "/api/editor");
  if (!response.ok) throw new Error("Start the Flask backend and reload.");
  const config = await response.json();
  if (!config.defaults || !config.catalog || !config.presets) throw new Error("Missing editor settings");
  Object.assign(editor, config);
}

export async function toolRequest(path, data, signal) {
  const response = await fetch(API_BASE + "/api/" + path, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data), signal,
  });
  if (!response.ok) throw new Error("Could not refresh " + path);
  return response.json();
}
