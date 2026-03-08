import { Router } from "express";
import {
  getFavorites,
  addFavorite,
  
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

export default router;