import { Router } from "express";
import {
  getAllCuisines,
  createCuisine,
  deleteCuisine,
} from "../controllers/cuisine.controller";

const router = Router();

router.get("/", getAllCuisines);
router.post("/", createCuisine);
router.delete("/:id", deleteCuisine);

export default router;

