import { Router } from "express";
import {
  getAllMealTypes,
  createMealType,
  deleteMealType,
} from "../controllers/mealType.controller";

const router = Router();

router.get("/", getAllMealTypes);
router.post("/", createMealType);
router.delete("/:id", deleteMealType);

export default router;

