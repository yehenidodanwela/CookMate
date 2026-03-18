import { Router } from "express";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  checkFavorite,
  clearFavorites,
} from "../controllers/favoritesController";
import { generateRecipes } from "../controllers/recipeControllers";
import { verifyToken } from "../middleware/verifyToken";

const router = Router();

// ─── Recipe Generation ────────────────────────────────────────────────────────
router.post("/generate", verifyToken, generateRecipes);

// ─── Favorites (all protected) ────────────────────────────────────────────────
router.use(verifyToken);
router.get("/favorites", getFavorites);
router.post("/favorites", addFavorite);
router.get("/favorites/check/:recipeId", checkFavorite);
router.delete("/favorites/:recipeId", removeFavorite);
router.delete("/favorites", clearFavorites);

export default router;
