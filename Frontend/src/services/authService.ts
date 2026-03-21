import api from "./api";
import axios from "axios";

// ─── SIGN UP ──────────────────────────────────────────────────────────────────
export const signUpUser = async (
  firstName: string,
  lastName: string,
  email: string,
  password: string
) => {
  console.log("[authService] signUpUser called with:", { firstName, lastName, email });
  const response = await api.post("/api/auth/signup", {
    firstName,
    lastName,
    email,
    password,
  });
  console.log("[authService] signUpUser response:", response.data);
  return response.data;
};

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
export const forgotPassword = async (email: string) => {
  console.log("[authService] forgotPassword called with:", email);
  const response = await api.post("/api/auth/forgot-password", { email });
  console.log("[authService] forgotPassword response:", response.data);
  return response.data;
};

// ─── GET TOKEN (needed for protected routes) ──────────────────────────────────
export const getToken = async (email: string, password: string) => {
  console.log("[authService] getToken called with:", email);
  const WEB_API_KEY = "AIzaSyCQtZv9GUVGU96UE3J7H8catw30hcXInVU"; // from Firebase Console → Project Settings → General
  const response = await axios.post(
    `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${WEB_API_KEY}`,
    { email, password, returnSecureToken: true }
  );
  console.log("[authService] getToken response:", response.data);
  return response.data.idToken;
};

// ─── GET PROFILE ──────────────────────────────────────────────────────────────
export const getProfile = async (token: string) => {
  console.log("[authService] getProfile called");
  const response = await api.get("/api/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log("[authService] getProfile response:", response.data);
  return response.data;
};

// ─── UPDATE ALLERGIES ─────────────────────────────────────────────────────────
export const updateAllergies = async (token: string, allergies: string[]) => {
  console.log("[authService] updateAllergies called with:", allergies);
  const response = await api.put(
    "/api/auth/allergies",
    { allergies },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  console.log("[authService] updateAllergies response:", response.data);
  return response.data;
};

// ─── UPDATE FAVORITES ─────────────────────────────────────────────────────────
export const updateFavorites = async (token: string, favorites: any[]) => {
  console.log("[authService] updateFavorites called with:", favorites);
  const response = await api.put(
    "/api/auth/favorites",
    { favorites },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  console.log("[authService] updateFavorites response:", response.data);
  return response.data;
};

// ─── UPDATE PROFILE ───────────────────────────────────────────────────────────
export const updateProfile = async (
  token: string,
  updates: { firstName?: string; lastName?: string; newPassword?: string }
) => {
  console.log("[authService] updateProfile called with:", updates);
  const response = await api.put(
    "/api/auth/profile",
    updates,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  console.log("[authService] updateProfile response:", response.data);
  return response.data;
};

// ─── DELETE ACCOUNT ───────────────────────────────────────────────────────────
export const deleteAccount = async (token: string) => {
  console.log("[authService] deleteAccount called");
  const response = await api.delete("/api/auth/account", {
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log("[authService] deleteAccount response:", response.data);
  return response.data;
};