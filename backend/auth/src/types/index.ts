import { Request } from "express";

// ─── Firestore Document Shapes ───────────────────────────────────────────────

export interface UserDocument {
  firebase_uid: string;
  firstName: string;
  lastName: string;
  email: string;
  allergies: string[];
  favorites: string[]; // array of recipe IDs
  fcm_token?: string;
  device?: {
    device_id: string;
    device_key: string;
    last_seen: number;
  };
  created_at: number; // unix timestamp
  updated_at: number;
}



// ─── Request Bodies ───────────────────────────────────────────────────────────

export interface SignUpBody {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface SignInBody {
  email: string;
  password: string;
}

export interface ForgotPasswordBody {
  email: string;
}
export interface UpdateProfileBody {
  firstName?: string;
  lastName?: string;
  currentPassword?: string;
  newPassword?: string;
}

// ─── Authenticated Request ────────────────────────────────────────────────────

/** Extended Express Request that carries the verified Firebase UID */
export interface AuthenticatedRequest extends Request {
  uid?: string;
  userEmail?: string;
}

// ─── API Response Shapes ──────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}