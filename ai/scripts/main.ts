import { generateRecipes } from "../src/services/recipeGenerator";
import {
  validateRecipes,
  Recipe
} from "../src/services/recipeValidator";

interface UserInput {
  selectedIngredients: string[];
  dietPreferences: string[];
  cuisine: string;
  mealType: string;
  servings: number;
  allergies: string[];
}

const userInput: UserInput = {
  selectedIngredients: [
    "Rice",
    "Coconut Milk",
    "Tomato",
    "Chili",
    "Curry Leaves",
    "Onion",
    "Garlic",
    "Eggplant",
    "Okra",
    "Lentils",
    "Green Beans",
    "Carrot"
  ],
  dietPreferences: ["Vegan", "Low-Sugar"],
  cuisine: "Sri Lankan",
  mealType: "Lunch",
  servings: 2,
  allergies: ["Peanuts"]
};

async function main(): Promise<void> {
  const recipes: Recipe[] = await generateRecipes(userInput);

  if (!recipes || recipes.length === 0) {
    console.log("No recipes generated.");
    return;
  }

  const safeRecipes: Recipe[] = recipes.filter((recipe: Recipe) =>
    validateRecipes([recipe], userInput).valid
  );

  if (safeRecipes.length === 0) {
    console.log(
      "All generated recipes contained allergens. No safe recipes to show."
    );
    return;
  }

  console.log(`\n=== ${safeRecipes.length} Allergen-Safe Recipes ===`);

  safeRecipes.forEach((r: Recipe, i: number) => {
    console.log(`\n=== Recipe ${i + 1} ===`);
    console.log(JSON.stringify(r, null, 2));
  });
}

main();
