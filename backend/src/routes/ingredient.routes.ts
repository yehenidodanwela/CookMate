import { Router } from "express";
import {
  getAllIngredients,
  createIngredient,
  deleteIngredient,
} from "../controllers/ingredient.controller";

const router = Router();

router.get("/", getAllIngredients);
router.post("/", createIngredient);
router.delete("/:id", deleteIngredient);

export default router;

