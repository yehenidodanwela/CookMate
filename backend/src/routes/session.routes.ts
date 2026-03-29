import { Router } from "express";
import { verifyToken } from "../middleware/auth.middleware";
import {
  startSession,
  updateSession,
  getActiveSession,
  endSession,
} from "../controllers/session.controller";

const router = Router();

router.use(verifyToken);

router.post("/start", startSession);
router.put("/update", updateSession);
router.get("/active", getActiveSession);
router.delete("/end", endSession);

export default router;