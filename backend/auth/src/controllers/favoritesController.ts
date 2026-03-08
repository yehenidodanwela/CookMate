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

// ─── Helpers ──────────────────────────────────────────────────────────────────

const chunkArray = <T>(arr: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );