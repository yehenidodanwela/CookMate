import { Router } from "express";
import { addReview, getReviews, getAverageRating } from "../controllers/reviewController";
import { verifyToken } from "../middleware/verifyToken";

const router = Router();

// Add review (protected)
router.post("/:recipeId/reviews", verifyToken, addReview);
// Get all reviews for a recipe
router.get("/:recipeId/reviews", getReviews);
// Get average rating for a recipe
router.get("/:recipeId/reviews/average", getAverageRating);

export default router;
