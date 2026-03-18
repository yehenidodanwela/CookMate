import { Request, Response } from "express";
import { db } from "../config/firebase";
import { verifyToken } from "../middleware/verifyToken";

const REVIEWS_COLLECTION = "reviews";

// POST /api/recipes/:recipeId/reviews
export const addReview = async (req: Request, res: Response) => {
  const { recipeId } = req.params;
  const { rating, comment } = req.body;
  const uid = req.uid || req.body.uid;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: "Rating must be 1-5." });
  }

  try {
    await db.collection(REVIEWS_COLLECTION).add({
      recipeId,
      uid,
      rating,
      comment,
      createdAt: Date.now(),
    });
    res.status(201).json({ success: true, message: "Review added." });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to add review." });
  }
};

// GET /api/recipes/:recipeId/reviews
export const getReviews = async (req: Request, res: Response) => {
  const { recipeId } = req.params;
  try {
    const snapshot = await db.collection(REVIEWS_COLLECTION)
      .where("recipeId", "==", recipeId)
      .get();
    const reviews = snapshot.docs.map(doc => doc.data());
    res.status(200).json({ success: true, data: { reviews } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch reviews." });
  }
};

// GET /api/recipes/:recipeId/reviews/average
export const getAverageRating = async (req: Request, res: Response) => {
  const { recipeId } = req.params;
  try {
    const snapshot = await db.collection(REVIEWS_COLLECTION)
      .where("recipeId", "==", recipeId)
      .get();
    const ratings = snapshot.docs.map(doc => doc.data().rating);
    const avg = ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length) : 0;
    res.status(200).json({ success: true, data: { average: avg } });
  } catch (error) {
    res.status(500).json({ success: false, message: "Failed to fetch average rating." });
  }
};