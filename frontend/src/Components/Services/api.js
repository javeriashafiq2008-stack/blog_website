import axios from "axios";

const DEFAULT_API_URL = "http://localhost:3000/blogapp";

/**
 * Local XAMPP development uses the default. A deployed frontend can point at a
 * hosted API with VITE_API_URL (set it in the Vercel project settings).
 */
export const API_BASE_URL = String(
  import.meta.env?.VITE_API_URL || DEFAULT_API_URL
).replace(/\/+$/, "");

export function apiOrigin(baseUrl = API_BASE_URL) {
  try {
    return new URL(baseUrl).origin;
  } catch {
    return "http://localhost:3000";
  }
}

export const API_ORIGIN = apiOrigin();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    "Content-type": "application/json",
  },
});

// Attach the JWT (or demo token) to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Keep the console useful without leaking noisy, expected failures.
    if (!error.response) {
      console.warn("API unreachable:", error.message);
    }
    return Promise.reject(error);
  }
);

export default api;
