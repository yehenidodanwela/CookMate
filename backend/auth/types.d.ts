import { DecodedIdToken } from "firebase-admin/auth";
import { Request } from "express";

declare module 'express' {
  interface Request {
    user?: DecodedIdToken;  // Add user property with Firebase token type
  }
}