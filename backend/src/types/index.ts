import { Request } from "express";

export interface AuthenticatedRequest extends Request {
  uid?: string;
  userEmail?: string;
  body: any;
  params: any;
  headers: any;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
}

export interface UserDocument {
  firebase_uid: string;
  firstName: string;
  lastName: string;
  email: string;
  allergies: string[];
  favorites: string[];
  fcm_token?: string;
  created_at: number;
  updated_at: number;
}

export interface SignUpBody {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface UpdateProfileBody {
  firstName?: string;
  lastName?: string;
  newPassword?: string;
}