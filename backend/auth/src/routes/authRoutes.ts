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


export default router;