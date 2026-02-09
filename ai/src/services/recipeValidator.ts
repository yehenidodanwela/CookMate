// --- Types ---

export interface Ingredient {
  name: string;
  quantity: string;
}

export interface Step {
  stepNumber: number;
  instruction: string;
  durationSeconds: number;
  expectedTemp: number | null;
}

export interface Recipe {
  title: string;
  shortDescription: string;
  cookTimeMinutes: number;
  servings: number;
  dietTags: string[];
  ingredients: Ingredient[];
  steps: Step[];
}

export interface UserInput {
  selectedIngredients: string[];
  dietPreferences: string[];
  cuisine: string;
  mealType: string;
  servings: number;
  allergies: string[];
}


export interface ValidationResult {
  valid: boolean;
  reason?: string;
}


// --- Function ---

export function validateRecipes(
  recipes: Recipe[],
  userInput: UserInput
): ValidationResult {

  if (!Array.isArray(recipes)) {
    return { valid: false, reason: "Recipes is not an array" };
  }

  for (let i = 0; i < recipes.length; i++) {
    const recipe = recipes[i];

    // Basic schema check
    if (
      typeof recipe.title !== "string" ||
      typeof recipe.shortDescription !== "string" ||
      typeof recipe.cookTimeMinutes !== "number" ||
      recipe.servings !== userInput.servings ||
      !Array.isArray(recipe.dietTags) ||
      !Array.isArray(recipe.ingredients) ||
      !Array.isArray(recipe.steps)
    ) {
      return { valid: false, reason: `Recipe ${i + 1} has invalid schema` };
    }

    // Check allergens
    for (const ing of recipe.ingredients) {
      if (userInput.allergies.includes(ing.name)) {
        return {
          valid: false,
          reason: `Recipe ${i + 1} contains allergen: ${ing.name}`
        };
      }
    }

    // Check steps
    for (const step of recipe.steps) {
      if (
        typeof step.stepNumber !== "number" ||
        typeof step.instruction !== "string" ||
        typeof step.durationSeconds !== "number" ||
        (step.expectedTemp !== null &&
          typeof step.expectedTemp !== "number")
      ) {
        return {
          valid: false,
          reason: `Recipe ${i + 1} has invalid step: ${step.stepNumber}`
        };
      }
    }
  }

  return { valid: true };
}
