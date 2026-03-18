import api from "./api";
import axios from "axios";

// ─── SIGN UP ──────────────────────────────────────────────────────────────────
export const signUpUser = async (
  firstName: string,
  lastName: string,
  email: string,
  password: string
) => {
  const response = await api.post("/api/auth/signup", {
    firstName,
    lastName,
    email,
    password,
  });
  return response.data;
};

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
export const forgotPassword = async (email: string) => {
  const response = await api.post("/api/auth/forgot-password", { email });
  return response.data;
};

// ─── GET TOKEN (needed for protected routes) ──────────────────────────────────
export const getToken = async (email: string, password: string) => {
  const WEB_API_KEY = "AIzaSyBC_6R32DpKT9gWgGMUx7ZiRGNyBBaviK4"; // from Firebase Console → Project Settings → General
  const response = await axios.post(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${WEB_API_KEY}`,
    { email, password, returnSecureToken: true }
  );
  return response.data.idToken;
};

// ─── GET PROFILE ──────────────────────────────────────────────────────────────
export const getProfile = async (token: string) => {
  const response = await api.get("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// ─── UPDATE ALLERGIES ─────────────────────────────────────────────────────────
export const updateAllergies = async (token: string, allergies: string[]) => {
  const response = await api.put(
    "/api/auth/allergies",
    { allergies },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// ─── UPDATE PROFILE ───────────────────────────────────────────────────────────
export const updateProfile = async (
  token: string,
  updates: { firstName?: string; lastName?: string; newPassword?: string }
) => {
  const response = await api.put(
    "/api/auth/profile",
    updates,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// ─── DELETE ACCOUNT ───────────────────────────────────────────────────────────
export const deleteAccount = async (token: string) => {
  const response = await api.delete("/api/auth/account", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};