import { Router } from "express";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  
} from "../controllers/favoritesController";
import { verifyToken } from "../middleware/verifyToken";

const router = Router();

// All routes under /api/recipes/favorites are protected
router.use(verifyToken);

/**
 * GET /api/recipes/favorites
 * Returns all favourite recipes (full objects) for the current user.
 */
router.get("/favorites", getFavorites);

/**
 * POST /api/recipes/favorites
 * Adds a recipe to favourites.
 * Body: { recipeId: string }
 */
router.post("/favorites", addFavorite);

/**
 * DELETE /api/recipes/favorites/:recipeId
 * Removes a specific recipe from favourites.
 */
router.delete("/favorites/:recipeId", removeFavorite);

export default router;