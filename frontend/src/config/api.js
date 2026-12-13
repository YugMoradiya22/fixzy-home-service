export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "https://fixzy-backend.onrender.com"
).replace(/\/+$/, "");

/**
 * Resolves either a local uploaded filename or an absolute cloud image URL.
 */
export const getUploadUrl = (filename) => {
  if (!filename) return "";
  if (/^https?:\/\//i.test(filename)) return filename;
  return `${API_BASE_URL}/uploads/${encodeURIComponent(filename)}`;
};
