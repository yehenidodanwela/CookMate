import { Response } from "express";
import { AuthenticatedRequest } from "../types";
import { db } from "../config/firebase";

const REVIEWS_COLLECTION = "reviews";

export const addReview = async (req: AuthenticatedRequest, res: Response) => {
  const { recipeId } = req.params;
  const { rating, comment, recipeData } = req.body;
  const uid = req.uid || req.body.uid;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: "Rating must be 1-5." });
  }

  try {
    const recipeSnap = await db.collection("recipes").doc(recipeId).get();
    if (!recipeSnap.exists && recipeData) {
      await db.collection("recipes").doc(recipeId).set(recipeData);
    }

    await db.collection(REVIEWS_COLLECTION).add({
      recipeId,
      uid,
      rating,
      comment,
      createdAt: Date.now(),
    });
    res.status(201).json({ success: true, message: "Review added." });
  } catch {
    res.status(500).json({ success: false, message: "Failed to add review." });
  }
};

export const getReviews = async (req: AuthenticatedRequest, res: Response) => {
  const { recipeId } = req.params;
  try {
    const snapshot = await db
      .collection(REVIEWS_COLLECTION)
      .where("recipeId", "==", recipeId)
      .get();
    const reviews = snapshot.docs.map((doc) => doc.data());
    res.status(200).json({ success: true, data: { reviews } });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch reviews." });
  }
};

export const getAverageRating = async (req: AuthenticatedRequest, res: Response) => {
  const { recipeId } = req.params;
  try {
    const snapshot = await db
      .collection(REVIEWS_COLLECTION)
      .where("recipeId", "==", recipeId)
      .get();
    const ratings = snapshot.docs.map((doc) => (doc.data() as { rating: number }).rating);
    const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
    res.status(200).json({ success: true, data: { average: avg } });
  } catch {
    res.status(500).json({ success: false, message: "Failed to fetch average rating." });
  }
};

