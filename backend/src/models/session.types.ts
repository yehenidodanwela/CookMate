export interface Timer {
  stepIndex: number;
  secondsRemaining: number;
  isRunning: boolean;
}

export interface RecipeStep {
  stepNumber: number;
  instruction: string;
  durationSeconds: number;
  expectedTemp?: number | string | null;
}

export interface RecipeIngredient {
  name: string;
  quantity: string;
}

export interface RecipeData {
  title: string;
  shortDescription: string;
  cookTimeMinutes: number;
  servings: number;
  dietTags: string[];
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  nutrition: {
    calories: number;
    protein: string;
    carbs: string;
    fat: string;
    fiber: string;
  };
}

export interface CookingSession {
  uid: string;
  recipeId: string;
  recipeData: RecipeData;      // ← full recipe saved here
  currentStep: number;
  timers: Timer[];
  startedAt: number;
  updatedAt: number;
}

export interface StartSessionBody {
  recipeId: string;
  recipeData: RecipeData;      // ← frontend sends full recipe
}

export interface UpdateSessionBody {
  currentStep?: number;
  timers?: Timer[];
}