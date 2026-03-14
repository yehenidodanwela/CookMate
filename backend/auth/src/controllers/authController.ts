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
export const signUp = async (
  req: Request<object, ApiResponse, SignUpBody>,
  res: Response<ApiResponse>
): Promise<void> => {
  const { firstName, lastName, email, password } = req.body;

  if (!firstName || !lastName || !email || !password) {
    res.status(400).json({ success: false, message: "All fields are required." });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    return;
  }

  try {
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: `${firstName} ${lastName}`,
    });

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
    const e = error as { code?: string };

    if (
      e.code === "auth/email-already-exists" ||
      e.code === "auth/invalid-email" ||
      e.code === "auth/weak-password"
    ) {
      res.status(400).json({
        success: false,
        message: "Unable to create account. Please check your details and try again.",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Something went wrong. Please try again later.",
    });
  }
};

// ─── Get Current User Profile ─────────────────────────────────────────────────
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
    res.status(500).json({ success: false, message: "Something went wrong. Please try again later." });
  }
};

// ─── Update Profile ───────────────────────────────────────────────────────────
export const updateProfile = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { firstName, lastName, newPassword } = req.body as UpdateProfileBody;

  if (!firstName && !lastName && !newPassword) {
    res.status(400).json({ success: false, message: "No fields to update." });
    return;
  }

  try {
    const authUpdates: { displayName?: string; password?: string } = {};

    if (firstName || lastName) {
      const docSnap = await db.collection(USERS_COLLECTION).doc(req.uid!).get();
      const existing = docSnap.data() as UserDocument;
      authUpdates.displayName = `${firstName ?? existing.firstName} ${lastName ?? existing.lastName}`;
    }

    if (newPassword) {
      if (newPassword.length < 6) {
        res.status(400).json({ success: false, message: "New password must be at least 6 characters." });
        return;
      }
      authUpdates.password = newPassword;
    }

    await auth.updateUser(req.uid!, authUpdates);

    const firestoreUpdates: Partial<UserDocument> = { updated_at: Date.now() };
    if (firstName) firestoreUpdates.firstName = firstName;
    if (lastName) firestoreUpdates.lastName = lastName;

    await db.collection(USERS_COLLECTION).doc(req.uid!).update(firestoreUpdates);

    res.status(200).json({ success: true, message: "Profile updated successfully." });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ success: false, message: "Something went wrong. Please try again later." });
  }
};

// ─── Forgot Password ──────────────────────────────────────────────────────────

export const forgotPassword = async (
  req: Request,
  res: Response<ApiResponse>
): Promise<void> => {
  const { email } = req.body as { email: string };

  if (!email) {
    res.status(400).json({ success: false, message: "Email is required." });
    return;
  }

  try {
    // This generates link AND sends the email automatically
    const actionCodeSettings = {
      url: 'https://cookmate-fa37d.firebaseapp.com',
      handleCodeInApp: false,
    };

    await auth.generatePasswordResetLink(email, actionCodeSettings);

    res.status(200).json({
      success: true,
      message: "If an account exists with this email, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(200).json({
      success: true,
      message: "If an account exists with this email, a password reset link has been sent.",
    });
  }
};
/*export const forgotPassword = async (
  req: Request,
  res: Response<ApiResponse>
): Promise<void> => {
  const { email } = req.body as { email: string };

  if (!email) {
    res.status(400).json({ success: false, message: "Email is required." });
    return;
  }

  try {
    await auth.generatePasswordResetLink(email);
    res.status(200).json({
      success: true,
      message: "If an account exists with this email, a password reset link has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(200).json({
      success: true,
      message: "If an account exists with this email, a password reset link has been sent.",
    });
  }
};*/

// ─── Update Allergies ─────────────────────────────────────────────────────────
export const updateAllergies = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { allergies } = req.body as { allergies: string[] };

  if (!Array.isArray(allergies)) {
    res.status(400).json({ success: false, message: "allergies must be an array." });
    return;
  }

  try {
    await db.collection(USERS_COLLECTION).doc(req.uid!).update({
      allergies,
      updated_at: Date.now(),
    });

    res.status(200).json({ success: true, message: "Allergies updated.", data: { allergies } });
  } catch (error) {
    console.error("Update allergies error:", error);
    res.status(500).json({ success: false, message: "Something went wrong. Please try again later." });
  }
};

// ─── Update FCM Token ─────────────────────────────────────────────────────────
export const updateFcmToken = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { fcmToken } = req.body as { fcmToken: string };

  if (!fcmToken) {
    res.status(400).json({ success: false, message: "fcmToken is required." });
    return;
  }

  try {
    await db.collection(USERS_COLLECTION).doc(req.uid!).update({
      fcm_token: fcmToken,
      updated_at: Date.now(),
    });

    res.status(200).json({ success: true, message: "FCM token updated." });
  } catch (error) {
    console.error("Update FCM token error:", error);
    res.status(500).json({ success: false, message: "Something went wrong. Please try again later." });
  }
};

// ─── Delete Account ───────────────────────────────────────────────────────────
export const deleteAccount = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    await db.collection(USERS_COLLECTION).doc(req.uid!).delete();
    await auth.deleteUser(req.uid!);

    res.status(200).json({
      success: true,
      message: "Account and all associated data have been permanently deleted.",
    });
  } catch (error) {
    console.error("Delete account error:", error);
    res.status(500).json({ success: false, message: "Something went wrong. Please try again later." });
  }
};