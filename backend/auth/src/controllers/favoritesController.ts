import { Response } from "express";
import { db } from "../config/firebase";
import { AuthenticatedRequest, ApiResponse, UserDocument } from "../types";
import * as admin from "firebase-admin";

const USERS_COLLECTION = "users";
const RECIPES_COLLECTION = "recipes";

// ─── Get All Favourites ───────────────────────────────────────────────────────

/**
 * GET /api/recipes/favorites
 * Protected route.
 *
 * Returns the full recipe objects for all of the user's saved favourites.
 * If a recipe no longer exists in Firestore it is silently skipped.
 */
export const getFavorites = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    const userSnap = await db.collection(USERS_COLLECTION).doc(req.uid!).get();

    if (!userSnap.exists) {
      res.status(404).json({ success: false, message: "User not found." });
      return;
    }

    const userData = userSnap.data() as UserDocument;
    const favoriteIds: string[] = userData.favorites ?? [];

    if (favoriteIds.length === 0) {
      res.status(200).json({
        success: true,
        message: "No favourite recipes yet.",
        data: { favorites: [] },
      });
      return;
    }

    // Firestore `in` query supports up to 30 items; chunk if needed
    const chunks = chunkArray(favoriteIds, 30);
    const recipes: admin.firestore.DocumentData[] = [];

    for (const chunk of chunks) {
      const snap = await db
        .collection(RECIPES_COLLECTION)
        .where(admin.firestore.FieldPath.documentId(), "in", chunk)
        .get();

      snap.docs.forEach((doc) => recipes.push({ id: doc.id, ...doc.data() }));
    }

    res.status(200).json({
      success: true,
      message: "Favourites retrieved.",
      data: { favorites: recipes },
    });
  } catch (error) {
    console.error("Get favourites error:", error);
    res.status(500).json({ success: false, message: "Failed to retrieve favourites." });
  }
};

// ─── Add Favourite ────────────────────────────────────────────────────────────

/**
 * POST /api/recipes/favorites
 * Protected route.
 *
 * Adds a recipe to the user's favourites list (idempotent — no duplicates).
 * Body: { recipeId: string }
 */
export const addFavorite = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { recipeId } = req.body as { recipeId: string };

  if (!recipeId) {
    res.status(400).json({ success: false, message: "recipeId is required." });
    return;
  }

  try {
    // Verify the recipe exists
    const recipeSnap = await db.collection(RECIPES_COLLECTION).doc(recipeId).get();
    if (!recipeSnap.exists) {
      res.status(404).json({ success: false, message: "Recipe not found." });
      return;
    }

    // arrayUnion safely prevents duplicate entries
    await db.collection(USERS_COLLECTION).doc(req.uid!).update({
      favorites: admin.firestore.FieldValue.arrayUnion(recipeId),
      updated_at: Date.now(),
    });

    res.status(200).json({
      success: true,
      message: "Recipe added to favourites.",
      data: { recipeId },
    });
  } catch (error) {
    console.error("Add favourite error:", error);
    res.status(500).json({ success: false, message: "Failed to add favourite." });
  }
};

// ─── Remove Favourite ─────────────────────────────────────────────────────────

/**
 * DELETE /api/recipes/favorites/:recipeId
 * Protected route.
 *
 * Removes a recipe from the user's favourites list.
 */
export const removeFavorite = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { recipeId } = req.params;

  if (!recipeId) {
    res.status(400).json({ success: false, message: "recipeId is required." });
    return;
  }

  try {
    await db.collection(USERS_COLLECTION).doc(req.uid!).update({
      favorites: admin.firestore.FieldValue.arrayRemove(recipeId),
      updated_at: Date.now(),
    });

    res.status(200).json({
      success: true,
      message: "Recipe removed from favourites.",
      data: { recipeId },
    });
  } catch (error) {
    console.error("Remove favourite error:", error);
    res.status(500).json({ success: false, message: "Failed to remove favourite." });
  }
};

// ─── Check if Recipe is Favourited ───────────────────────────────────────────

/**
 * GET /api/recipes/favorites/check/:recipeId
 * Protected route.
 *
 * Quickly checks whether a specific recipe is in the user's favourites.
 * Returns: { isFavorite: boolean }
 */
export const checkFavorite = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { recipeId } = req.params;

  try {
    const userSnap = await db.collection(USERS_COLLECTION).doc(req.uid!).get();

    if (!userSnap.exists) {
      res.status(404).json({ success: false, message: "User not found." });
      return;
    }

    const { favorites = [] } = userSnap.data() as UserDocument;

    res.status(200).json({
      success: true,
      message: "Favourite status retrieved.",
      data: { isFavorite: favorites.includes(recipeId) },
    });
  } catch (error) {
    console.error("Check favourite error:", error);
    res.status(500).json({ success: false, message: "Failed to check favourite status." });
  }
};

// ─── Clear All Favourites ─────────────────────────────────────────────────────

/**
 * DELETE /api/recipes/favorites
 * Protected route.
 *
 * Clears all favourites for the user (useful for testing / account cleanup).
 */
export const clearFavorites = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    await db.collection(USERS_COLLECTION).doc(req.uid!).update({
      favorites: [],
      updated_at: Date.now(),
    });

    res.status(200).json({ success: true, message: "All favourites cleared." });
  } catch (error) {
    console.error("Clear favourites error:", error);
    res.status(500).json({ success: false, message: "Failed to clear favourites." });
  }
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const chunkArray = <T>(arr: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );