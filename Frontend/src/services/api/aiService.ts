import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchWithTimeout, getApiBaseUrl, joinUrl } from "./index";

export interface RecipeRequest {
  selectedIngredients: string[];
  allergies?: string[];
  servings?: number;
  meal_type?: string;
  cuisine?: string;
  diet_tag?: string;
}

export interface RecipeIngredient {
  name: string;
  quantity: string;
}

export interface RecipeStep {
  stepNumber: number;
  instruction: string;
  durationSeconds: number;
  expectedTemp?: number | string | null;
}

export interface Recipe {
  title: string;
  shortDescription: string;
  cookTimeMinutes: number;
  servings: number;
  dietTags: string[];
  ingredients: RecipeIngredient[];
  nutrition: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
    fiber: string;
  };
  steps: RecipeStep[];
  matchScore: number;
  exactMatch: boolean;
  userIngredients: RecipeIngredient[];
  additionalIngredients: RecipeIngredient[];
}

export interface RecipeResponse {
  exactMatch: boolean;
  recipes: Recipe[];
}

export const generateRecipes = async (
  input: RecipeRequest
): Promise<RecipeResponse> => {
  const baseUrl = getApiBaseUrl(5000);
  const requestUrl = joinUrl(baseUrl, "/api/recipes/generate");

  // Get Firebase token stored by SignInScreen
  const token = await AsyncStorage.getItem("userToken");

  const res = await fetchWithTimeout(requestUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(input),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message ?? "Failed to generate recipes from backend.");
  }

  // Node wraps response in { success, message, data: { exactMatch, recipes } }
  return data.data as RecipeResponse;
};