import { Router } from "express";
import { verifyToken } from "../middleware/auth.middleware";
import {
  getFavorites,
  addFavorite,
  removeFavorite,
  checkFavorite,
  clearFavorites,
} from "../controllers/favorites.controller";
import {
  addReview,
  getReviews,
  getAverageRating,
} from "../controllers/review.controller";
import { generateRecipes } from "../controllers/recipeControllers";

const router = Router();

router.use("/favorites", verifyToken);

router.get("/favorites", getFavorites);
router.post("/favorites", addFavorite);
router.get("/favorites/check/:recipeId", checkFavorite);
router.delete("/favorites/:recipeId", removeFavorite);
router.delete("/favorites", clearFavorites);

router.post("/:recipeId/reviews", verifyToken, addReview);
router.get("/:recipeId/reviews", getReviews);
router.get("/:recipeId/reviews/average", getAverageRating);

router.post("/generate", verifyToken, generateRecipes);

export default router;
