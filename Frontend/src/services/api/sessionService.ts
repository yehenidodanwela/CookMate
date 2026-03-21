import { fetchWithTimeout, getApiBaseUrl, joinUrl } from "./index";

const apiFetch = async (path: string, options: RequestInit = {}, token?: string) => {
  const baseUrl = getApiBaseUrl(5000);
  const requestUrl = joinUrl(baseUrl, path);
  const res = await fetchWithTimeout(requestUrl, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
};

export interface Timer {
  stepIndex: number;
  secondsRemaining: number;
  isRunning: boolean;
}

export const startCookingSession = async (recipeId: string, recipeData: object, token: string) =>
  apiFetch("/api/session/start", {
    method: "POST",
    body: JSON.stringify({ recipeId, recipeData }),
  }, token);

export const updateCookingSession = async (updates: {
  currentStep?: number;
  timers?: Timer[];
}, token: string) =>
  apiFetch("/api/session/update", {
    method: "PUT",
    body: JSON.stringify(updates),
  }, token);

export const getActiveSession = async (token: string) =>
  apiFetch("/api/session/active", { method: "GET" }, token);

export const endCookingSession = async (token: string) =>
  apiFetch("/api/session/end", { method: "DELETE" }, token);