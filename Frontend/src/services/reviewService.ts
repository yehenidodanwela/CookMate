import api from "./api";

// Add a review (requires auth token)
export const addReview = async (token: string, recipeId: string, rating: number, comment: string, recipeData?: any) => {
  const response = await api.post(
    `/api/recipes/${recipeId}/reviews`,
    { rating, comment, recipeData },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

// Get all reviews for a recipe
export const getReviews = async (recipeId: string) => {
  const response = await api.get(`/api/recipes/${recipeId}/reviews`);
  return response.data;
};

// Get average rating for a recipe
export const getAverageRating = async (recipeId: string) => {
  const response = await api.get(`/api/recipes/${recipeId}/reviews/average`);
  return response.data;
};
