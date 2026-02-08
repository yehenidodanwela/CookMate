import { generateRecipes } from "./ai/recipeGenerator.js";
import { validateRecipes } from "./ai/recipeValidator.js";

const userInput = {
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

async function main() {
  const recipes = await generateRecipes(userInput);

  if (!recipes || recipes.length === 0) {
    console.log("No recipes generated.");
    return;
  }

  // Filter allergen-safe recipes
  const safeRecipes = recipes.filter(recipe => validateRecipes([recipe], userInput).valid);

  if (safeRecipes.length === 0) {
    console.log("All generated recipes contained allergens. No safe recipes to show.");
    return;
  }

  console.log(`\n=== ${safeRecipes.length} Allergen-Safe Recipes ===`);
  safeRecipes.forEach((r, i) => {
    console.log(`\n=== Recipe ${i + 1} ===`);
    console.log(JSON.stringify(r, null, 2));
  });
}

main();

