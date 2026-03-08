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

export interface RecipeDocument {
  _id: string;
  title: string;
  image_url?: string;
  calories?: number;
  cook_time_minutes: number;
  ingredients: { name: string; quantity: string }[];
  allergens: string[];
  steps: {
    step_number: number;
    instruction: string;
    target_temp?: number;
    duration_sec?: number;
  }[];
  cuisine_type?: string;
  meal_type?: string;
  created_by?: string; // uid of user if user-generated
  created_at: number;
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

export interface AddFavoriteBody {
  recipeId: string;
}

export interface RemoveFavoriteBody {
  recipeId: string;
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