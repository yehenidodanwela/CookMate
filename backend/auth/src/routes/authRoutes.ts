import { Router } from "express";
import {
  signUp,
  getMe,
  updateProfile,
  forgotPassword,
  resetPassword,
  updateAllergies,
  updateFcmToken,
  deleteAccount,
  googleSignIn,
} from "../controllers/authController";
// Google Sign-In

import { verifyToken } from "../middleware/verifyToken";

const router = Router();

console.log("Auth routes mounted");

router.get("/test", (_req, res) => {
  res.json({ success: true, message: "Auth router is working" });
});

// ─── Public Routes ────────────────────────────────────────────────────────────

/**
 * POST /api/auth/signup
 * Creates a new user account (Firebase Auth + Firestore document).
 * Body: { firstName, lastName, email, password }
 */
router.post("/signup", signUp);
// Google Sign-In
router.post("/google-signin", googleSignIn);

/**
 * POST /api/auth/forgot-password
 * Sends a 6-digit password reset code via email.
 * Body: { email }
 *
 * NOTE: This endpoint intentionally returns 200 for all requests to avoid
 * leaking whether an email exists.
 */
router.post("/forgot-password", forgotPassword);

/**
 * POST /api/auth/reset-password
 * Resets the user's password using a 6-digit code previously emailed.
 * Body: { email, code, newPassword }
 */
router.post("/reset-password", resetPassword);

// ─── Protected Routes (require valid Firebase ID token) ───────────────────────

/**
 * GET /api/auth/me
 * Returns the current user's profile from Firestore.
 */
router.get("/me", verifyToken, getMe);

/**
 * PUT /api/auth/profile
 * Updates name and/or password.
 * Body: { firstName?, lastName?, newPassword? }
 */
router.put("/profile", verifyToken, updateProfile);

/**
 * PUT /api/auth/allergies
 * Replaces the user's allergy list.
 * Body: { allergies: string[] }
 */
router.put("/allergies", verifyToken, updateAllergies);

/**
 * PUT /api/auth/fcm-token
 * Updates the FCM push notification token.
 * Body: { fcmToken: string }
 */
router.put("/fcm-token", verifyToken, updateFcmToken);

/**
 * DELETE /api/auth/account
 * Permanently deletes the Firebase Auth user and their Firestore document.
 * The client MUST call reauthenticateWithCredential() before this.
 */
router.delete("/account", verifyToken, deleteAccount);

export default router;