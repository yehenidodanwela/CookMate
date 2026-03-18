// This module is for auth-related endpoints (Firebase token + auth routes).
// By default it points at the backend port (5000).
import axios from "axios";
import { getApiBaseUrl } from "./api/index";

const BASE_URL = getApiBaseUrl(5000, "EXPO_PUBLIC_AUTH_BASE_URL");

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;

// Re-export helper API functions from the api folder
export * from './api/index';
