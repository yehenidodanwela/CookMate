import { Router } from "express";
import {
  getAllPreferences,
  createPreference,
  deletePreference,
} from "../controllers/preference.controller";

const router = Router();

router.get("/", getAllPreferences);
router.post("/", createPreference);
router.delete("/:id", deletePreference);

export default router;

