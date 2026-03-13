import { Response, NextFunction } from "express";
import { auth } from "../config/firebase";
import { AuthenticatedRequest, ApiResponse } from "../types";

/**
 * Middleware: verifyToken
 *
 * Reads the Bearer token from the Authorization header, verifies it with
 * Firebase Auth, and attaches `uid` + `userEmail` to the request object.
 *
 * Usage (in routes):
 *   router.get("/protected", verifyToken, myController);
 */
export const verifyToken = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      success: false,
      message: "Unauthorized: No token provided.",
    });
    return;
  }

  const idToken = authHeader.split("Bearer ")[1];

  try {
    const decodedToken = await auth.verifyIdToken(idToken);
    req.uid = decodedToken.uid;
    req.userEmail = decodedToken.email;
    next();
  } catch (error) {
    console.error("Token verification failed:", error);
    res.status(401).json({
      success: false,
      message: "Unauthorized: Invalid or expired token.",
    });
  }
};