const API_BASE = "http://localhost:3000";

export function getImageUrl(path, fallback = "https://placehold.co/600x400/f5f5f5/a3a3a3?text=No+Image") {
  if (!path) return fallback;
  if (path.startsWith("http")) return path;
  return `${API_BASE}/${path.replace(/^\//, "")}`;
}

export function getUserId(user) {
  return user?.userid || user?.id;
}
