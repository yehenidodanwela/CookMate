import { Router } from "express";
import {
  getAllAllergies,
  createAllergy,
  deleteAllergy,
} from "../controllers/allergy.controller";

const router = Router();

router.get("/", getAllAllergies);
router.post("/", createAllergy);
router.delete("/:id", deleteAllergy);

export default router;

