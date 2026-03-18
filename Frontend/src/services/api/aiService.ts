import { getStoredToken } from "../tokenStorage";

declare const process: { env: { EXPO_PUBLIC_SESSION_BASE_URL?: string } };

const NODE_API_URL = (
  process.env.EXPO_PUBLIC_SESSION_BASE_URL ?? "http://localhost:5000"
).trim();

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
  expectedTemp?: number | null;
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
  // Get Firebase token stored by SignInScreen (saved as "userToken")
  const token = await getStoredToken();

  const res = await fetch(`${NODE_API_URL}/api/recipes/generate`, {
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