import { Response } from "express";
import * as admin from "firebase-admin";
import { db } from "../config/firebase";
import { AuthenticatedRequest, ApiResponse, UserDocument } from "../types";

const USERS_COLLECTION = "users";
const RECIPES_COLLECTION = "recipes";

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
    const rawFavorites: any[] = userData.favorites ?? [];

    if (rawFavorites.length === 0) {
      res.status(200).json({
        success: true,
        message: "No favourite recipes yet.",
        data: { favorites: [] },
      });
      return;
    }

    // Handle backward compatibility for users who have full objects saved instead of string IDs
    const favoriteIds: string[] = [];
    const fullRecipes: any[] = [];
    
    for (const fav of rawFavorites) {
      if (typeof fav === "object" && fav !== null) {
        fullRecipes.push(fav);
      } else if (typeof fav === "string") {
        const trimmed = fav.trim();
        // Ignore empty strings and paths with slashes which crash Firestore in-queries
        if (trimmed !== "" && !trimmed.includes("/")) {
          favoriteIds.push(trimmed);
        }
      }
    }

    // If there are no valid string IDs to query, just return the full objects we already have
    if (favoriteIds.length === 0) {
      res.status(200).json({
        success: true,
        message: "Favourites retrieved.",
        data: { favorites: fullRecipes },
      });
      return;
    }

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
      data: { favorites: [...fullRecipes, ...recipes] },
    });
  } catch (error) {
    console.error("Get favourites error:", error);
    res.status(500).json({ success: false, message: "Failed to retrieve favourites." });
  }
};

export const addFavorite = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  const { recipeId, recipeData } = req.body as { recipeId: string; recipeData?: any };

  if (!recipeId) {
    res.status(400).json({ success: false, message: "recipeId is required." });
    return;
  }

  try {
    const recipeSnap = await db.collection(RECIPES_COLLECTION).doc(recipeId).get();
    if (!recipeSnap.exists) {
      if (recipeData) {
        await db.collection(RECIPES_COLLECTION).doc(recipeId).set(recipeData);
      } else {
        res.status(404).json({ success: false, message: "Recipe not found." });
        return;
      }
    }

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

const chunkArray = <T>(arr: T[], size: number): T[][] =>
  Array.from({ length: Math.ceil(arr.length / size) }, (_, i) =>
    arr.slice(i * size, i * size + size)
  );

