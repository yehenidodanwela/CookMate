import { Request, Response } from "express";
import { auth, db } from "../config/firebase";
import {
  AuthenticatedRequest,
  SignUpBody,
  UpdateProfileBody,
  ApiResponse,
  UserDocument,
} from "../types";
import { sendResetCodeEmail } from "../utils/email";
import { isDomainValid } from "../utils/emailValidator";

const USERS_COLLECTION = "users";
const PASSWORD_RESET_COLLECTION = "password_reset_codes";

const generateSixDigitCode = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const getPasswordResetDocRef = (code: string) => db.collection(PASSWORD_RESET_COLLECTION).doc(code);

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

  const validDomain = await isDomainValid(email);
  if (!validDomain) {
    res.status(400).json({ success: false, message: "This email address doesn't exist. Please enter a real email." });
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
    console.error("Sign up error:", error);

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

export const googleSignIn = async (req: Request, res: Response) => {
  const { idToken } = req.body;
  if (!idToken) {
    return res.status(400).json({ success: false, message: "Missing Firebase ID token." });
  }
  try {
    const decoded = await auth.verifyIdToken(idToken);
    const { uid, email, name } = decoded;

    const userDoc = db.collection("users").doc(uid);
    const doc = await userDoc.get();
    if (!doc.exists) {
      await userDoc.set({
        firebase_uid: uid,
        email,
        firstName: name?.split(" ")[0] || "",
        lastName: name?.split(" ").slice(1).join(" ") || "",
        allergies: [],
        favorites: [],
        created_at: Date.now(),
        updated_at: Date.now(),
      });
    }
    res.status(200).json({ success: true, message: "Google sign-in successful.", uid, email });
  } catch (error) {
    console.error("Google sign-in error:", error);
    res.status(401).json({ success: false, message: "Invalid Firebase ID token." });
  }
};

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
        favorites: userData.favorites,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ success: false, message: "Failed to retrieve profile." });
  }
};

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
    res.status(500).json({ success: false, message: "Failed to update profile." });
  }
};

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
    const user = await auth.getUserByEmail(email).catch(() => null);
    if (!user) {
      res.status(200).json({
        success: true,
        message:
          "If an account exists with this email, a password reset code has been sent.",
      });
      return;
    }

    const code = generateSixDigitCode();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    await getPasswordResetDocRef(code).set({
      email,
      code,
      expiresAt,
    });

    sendResetCodeEmail(email, code).catch(console.error);

    res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a password reset code has been sent.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    res.status(200).json({
      success: true,
      message:
        "If an account exists with this email, a password reset code has been sent.",
    });
  }
};

export const verifyResetCode = async (
  req: Request,
  res: Response<ApiResponse>
): Promise<void> => {
  const { email, code } = req.body as { email: string; code: string };

  if (!email || !code) {
    res.status(400).json({ success: false, message: "Email and code are required." });
    return;
  }

  try {
    const docSnap = await getPasswordResetDocRef(code).get();
    if (!docSnap.exists) {
      res.status(400).json({ success: false, message: "Invalid or expired reset code." });
      return;
    }

    const data = docSnap.data() as { email: string; expiresAt: number };
    if (data.email !== email) {
      res.status(400).json({ success: false, message: "Invalid reset code." });
      return;
    }

    if (Date.now() > data.expiresAt) {
      await getPasswordResetDocRef(code).delete();
      res.status(400).json({ success: false, message: "Reset code has expired." });
      return;
    }

    res.status(200).json({ success: true, message: "Code is valid." });
  } catch (error) {
    console.error("Verify reset code error:", error);
    res.status(500).json({ success: false, message: "Failed to verify code." });
  }
};

export const resetPassword = async (
  req: Request,
  res: Response<ApiResponse>
): Promise<void> => {
  const { email, code, newPassword } = req.body as {
    email: string;
    code: string;
    newPassword: string;
  };

  if (!email || !code || !newPassword) {
    res.status(400).json({ success: false, message: "Email, code, and new password are required." });
    return;
  }

  if (newPassword.length < 6) {
    res.status(400).json({ success: false, message: "Password must be at least 6 characters." });
    return;
  }

  try {
    const docSnap = await getPasswordResetDocRef(code).get();
    if (!docSnap.exists) {
      res.status(400).json({ success: false, message: "Invalid or expired reset code." });
      return;
    }

    const data = docSnap.data() as { email: string; expiresAt: number };
    if (data.email !== email) {
      res.status(400).json({ success: false, message: "Invalid reset code." });
      return;
    }

    if (Date.now() > data.expiresAt) {
      await getPasswordResetDocRef(code).delete();
      res.status(400).json({ success: false, message: "Reset code has expired." });
      return;
    }

    const userRecord = await auth.getUserByEmail(email);
    await auth.updateUser(userRecord.uid, { password: newPassword });

    await getPasswordResetDocRef(code).delete();

    res.status(200).json({ success: true, message: "Password reset successfully." });
  } catch (error) {
    console.error("Reset password error:", error);
    res.status(500).json({ success: false, message: "Failed to reset password." });
  }
};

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
    res.status(500).json({ success: false, message: "Failed to update allergies." });
  }
};

export const updateFavorites = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { favorites } = req.body as { favorites: any[] };

  if (!Array.isArray(favorites)) {
    res.status(400).json({ success: false, message: "favorites must be an array." });
    return;
  }

  try {
    await db.collection(USERS_COLLECTION).doc(req.uid!).update({
      favorites,
      updated_at: Date.now(),
    });

    res.status(200).json({ success: true, message: "Favorites updated.", data: { favorites } });
  } catch (error) {
    console.error("Update favorites error:", error);
    res.status(500).json({ success: false, message: "Failed to update favorites." });
  }
};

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
    res.status(500).json({ success: false, message: "Failed to update FCM token." });
  }
};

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
    res.status(500).json({ success: false, message: "Failed to delete account." });
  }
};

interface FirebaseError {
  code: string;
  message: string;
}

const isFirebaseError = (error: unknown): error is FirebaseError => {
  return typeof error === "object" && error !== null && "code" in error;
};
