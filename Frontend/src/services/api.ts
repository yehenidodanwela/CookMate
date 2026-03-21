// Axios client used by screens/services for backend requests.
// Keep this pointing at the same backend that serves /api/auth, /api/session, etc.
import axios from "axios";
import { getApiBaseUrl, joinUrl, normalizeBaseUrl } from "./api/index";

// Use the main API base URL; auth routes live under /api/auth on the same server.
const BASE_URL = getApiBaseUrl(5000, "EXPO_PUBLIC_API_BASE_URL");

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const resolvedBase = normalizeBaseUrl(config.baseURL ?? BASE_URL);
  const requestPath = config.url ?? "";
  const fullUrl = joinUrl(resolvedBase, requestPath);

  console.log("[API] Base URL:", resolvedBase);
  console.log("[API] Request:", fullUrl);

  return config;
});

export default api;

// Re-export helper API functions from the api folder
export * from './api/index';
