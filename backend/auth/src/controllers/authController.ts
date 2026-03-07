import { Request, Response } from "express";
import { auth, db } from "../config/firebase";
import {
  AuthenticatedRequest,
  SignUpBody,
  UpdateProfileBody,
  ApiResponse,
  UserDocument,
} from "../types";

const USERS_COLLECTION = "users";

// ─── Sign Up ──────────────────────────────────────────────────────────────────

/**
 * POST /api/auth/signup
 *
 * Creates a Firebase Auth user AND a Firestore user document.
 * The client (React Native) should call Firebase Auth directly to get an ID token
 * after sign-up, but this endpoint handles account provisioning on the backend.
 *
 * Body: { firstName, lastName, email, password }
 */
export const signUp = async (
  req: Request<object, ApiResponse, SignUpBody>,
  res: Response<ApiResponse>
): Promise<void> => {
  const { firstName, lastName, email, password } = req.body;

  // Basic validation
  if (!firstName || !lastName || !email || !password) {
    res.status(400).json({ success: false, message: "All fields are required." });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    return;
  }

  try {
    // 1. Create user in Firebase Authentication
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: `${firstName} ${lastName}`,
    });

    // 2. Create user document in Firestore
    const now = Date.now();
    const userData: UserDocument = {
      firebase_uid: userRecord.uid,
      firstName,
      lastName,
      email,
      allergies: [],
      favorites: [],
      created_at: now,
      updated_at: now,
    };

    await db.collection(USERS_COLLECTION).doc(userRecord.uid).set(userData);

    res.status(201).json({
      success: true,
      message: "Account created successfully.",
      data: {
        uid: userRecord.uid,
        email: userRecord.email,
        displayName: userRecord.displayName,
      },
    });
  } catch (error: unknown) {
    console.error("Sign up error:", error);

    // Firebase error codes
    if (isFirebaseError(error)) {
      if (error.code === "auth/email-already-exists") {
        res.status(409).json({ success: false, message: "An account with this email already exists." });
        return;
      }
      if (error.code === "auth/invalid-email") {
        res.status(400).json({ success: false, message: "Invalid email address." });
        return;
      }
      if (error.code === "auth/weak-password") {
        res.status(400).json({ success: false, message: "Password is too weak." });
        return;
      }
    }

    res.status(500).json({ success: false, message: "Failed to create account. Please try again." });
  }
};

// ─── Get Current User Profile ─────────────────────────────────────────────────

/**
 * GET /api/auth/me
 * Protected route — returns the Firestore user document for the logged-in user.
 */
export const getMe = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    const docSnap = await db.collection(USERS_COLLECTION).doc(req.uid!).get();

    if (!docSnap.exists) {
      res.status(404).json({ success: false, message: "User profile not found." });
      return;
    }

    const userData = docSnap.data() as UserDocument;

    res.status(200).json({
      success: true,
      message: "User profile retrieved.",
      data: {
        uid: userData.firebase_uid,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        allergies: userData.allergies,
        favoritesCount: userData.favorites.length,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ success: false, message: "Failed to retrieve profile." });
  }
};

