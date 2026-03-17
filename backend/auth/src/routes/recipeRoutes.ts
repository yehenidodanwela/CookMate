import { Router } from "express";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  checkFavorite,
  clearFavorites,
} from "../controllers/favoritesController";
import { verifyToken } from "../middleware/verifyToken";

const router = Router();

// All routes under /api/recipes/favorites are protected
router.use(verifyToken);

/**
 * GET /api/recipes/favorites
 * Returns all favourite recipes (full objects) for the current user.
 *
 * Response:
 * {
 *   success: true,
 *   data: { favorites: RecipeDocument[] }
 * }
 */
router.get("/favorites", getFavorites);

/**
 * POST /api/recipes/favorites
 * Adds a recipe to favourites.
 * Body: { recipeId: string }
 */
router.post("/favorites", addFavorite);

/**
 * GET /api/recipes/favorites/check/:recipeId
 * Returns whether a specific recipe is in the user's favourites.
 *
 * Response: { success: true, data: { isFavorite: boolean } }
 */
router.get("/favorites/check/:recipeId", checkFavorite);

/**
 * DELETE /api/recipes/favorites/:recipeId
 * Removes a specific recipe from favourites.
 */
router.delete("/favorites/:recipeId", removeFavorite);

/**
 * DELETE /api/recipes/favorites
 * Clears ALL favourites for the current user.
 */
router.delete("/favorites", clearFavorites);

export default router;