import { Router, Request, Response } from "express";
import {
  signUp,
  getMe,
  updateProfile,
  forgotPassword,
  verifyResetCode,
  resetPassword,
  updateAllergies,
  updateFavorites,
  updateFcmToken,
  deleteAccount,
  googleSignIn,
} from "../controllers/auth.controller";
import { verifyToken } from "../middleware/auth.middleware";

const router = Router();

router.get("/test", (_req: Request, res: Response) => {
  res.json({ success: true, message: "Auth router is working" });
});

router.post("/signup", signUp);
router.post("/google-signin", googleSignIn);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-code", verifyResetCode);
router.post("/reset-password", resetPassword);

router.get("/me", verifyToken, getMe);
router.put("/profile", verifyToken, updateProfile);
router.put("/allergies", verifyToken, updateAllergies);
router.put("/favorites", verifyToken, updateFavorites);
router.put("/fcm-token", verifyToken, updateFcmToken);
router.delete("/account", verifyToken, deleteAccount);

export default router;
