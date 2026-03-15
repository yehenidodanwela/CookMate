declare const process: { env: { EXPO_PUBLIC_AI_BASE_URL?: string } };
const AI_BASE_URL = (process.env.EXPO_PUBLIC_AI_BASE_URL ?? "http://localhost:5002").trim();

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

export const generateRecipes = async (input: RecipeRequest): Promise<RecipeResponse> => {
  const res = await fetch(`${AI_BASE_URL}/recipes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to generate recipes");
  return data;
};