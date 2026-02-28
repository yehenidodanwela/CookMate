import express from "express";
import { auth, db } from "../firebaseAdmin";
import { verifyToken } from "../middleware/verifyToken.js";
import axios from "axios";
const router = express.Router();

router.post("/signup", async (req: express.Request, res: express.Response) => {
  const { email, password, name } = req.body ;
  if (!email || !password || !name) return res.status(400).json({ error: "Invalid data", code: 400 });
  try {
    const userRecord = await auth.createUser({ email, password });
    await db.collection("users").doc(userRecord.uid).set({ name, email, createdAt: new Date() });
    res.status(201).json({ uid: userRecord.uid, message: "Account created" });
  } catch (error: any) {
  console.error("REAL FIREBASE ERROR:", error);
  return res.status(500).json({
    message: error.message,
    code: error.code
  });
}
});
export default router;
