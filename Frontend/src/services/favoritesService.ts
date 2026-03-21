import api from "./api";

// ─── GET ALL FAVOURITES ───────────────────────────────────────────────────────
export const getFavorites = async (token: string) => {
  const response = await api.get("/api/recipes/favorites", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.data.favorites;
};

// ─── ADD FAVOURITE ────────────────────────────────────────────────────────────
export const addFavorite = async (token: string, recipeId: string, recipeData?: any) => {
  const response = await api.post(
    "/api/recipes/favorites",
    { recipeId, recipeData },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// ─── REMOVE FAVOURITE ─────────────────────────────────────────────────────────
export const removeFavorite = async (token: string, recipeId: string) => {
  const response = await api.delete(`/api/recipes/favorites/${recipeId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
};

// ─── CHECK FAVOURITE ──────────────────────────────────────────────────────────
export const checkFavorite = async (token: string, recipeId: string) => {
  const response = await api.get(
    `/api/recipes/favorites/check/${recipeId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data.data.isFavorite;
};