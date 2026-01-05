import { generateRecipes } from "./ai/recipeGenerator.js";

async function main() {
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


  console.log("Generating recipes from OpenAI (3–6 unique recipes)...");

  const recipes = await generateRecipes(userInput);

  if (recipes.length === 0) {
    console.log("No recipes generated.");
    return;
  }

  console.log(`\n=== Generated ${recipes.length} Recipes ===`);
  recipes.forEach((r, i) => {
    console.log(`\n=== Recipe ${i + 1} ===`);
    console.log(JSON.stringify(r, null, 2));
  });
}

main();

