import { Router } from "express";
import {
  signUp,
  getMe,
  updateProfile,
  forgotPassword,
  updateAllergies,
  updateFcmToken,
  deleteAccount,
} from "../controllers/authController";
import { verifyToken } from "../middleware/verifyToken";

const router = Router();

// ─── Public Routes ────────────────────────────────────────────────────────────

/**
 * POST /api/auth/signup
 * Creates a new user account (Firebase Auth + Firestore document).
 * Body: { firstName, lastName, email, password }
 */
router.post("/signup", signUp);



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
 * POST /api/auth/forgot-password
 * Sends a password-reset email via Firebase Auth.
 * Body: { email }
 */
router.post("/forgot-password", forgotPassword);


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