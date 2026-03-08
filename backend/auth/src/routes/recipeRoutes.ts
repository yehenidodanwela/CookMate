import { Router } from "express";
import {
  getFavorites,
  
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

export default router;