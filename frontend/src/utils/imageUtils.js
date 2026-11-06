import { API_ORIGIN } from "../Components/Services/api";

export const DEFAULT_IMAGE = "/demo/covers/general.jpg";

/**
 * Cover images are stored either as absolute URLs (Cloudinary), public demo
 * assets (/demo/covers/...), or API-relative upload paths (/uploads/...).
 */
export function getImageUrl(path, fallback = DEFAULT_IMAGE) {
  if (!path) return fallback;
  const value = String(path).trim();
  if (!value) return fallback;
  if (/^(https?:|data:|blob:)/i.test(value)) return value;
  if (value.startsWith("/uploads/")) return `${API_ORIGIN}${value}`;
  if (value.startsWith("/")) return value;
  return `${API_ORIGIN}/${value.replace(/^\/+/, "")}`;
}

export function getUserId(user) {
  return user?.userid || user?.id;
}
