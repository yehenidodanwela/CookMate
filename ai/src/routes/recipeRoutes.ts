import express, { Request, Response, Router } from "express";
import { generateRecipes } from "../services/recipeGenerator.js"; // ✅ add .js
import { validateRecipes, Recipe } from "../services/recipeValidator.js"; // ✅ add .js


interface UserInput {
  selectedIngredients: string[];
  dietPreferences: string[];
  cuisine: string;
  mealType: string;
  servings: number;
  allergies: string[];
}

const router: Router = express.Router();

router.post("/recipes", async (req: Request, res: Response) => {
  const userInput: UserInput = req.body;

  if (!userInput.selectedIngredients?.length) {
    return res.status(400).json({ message: "Ingredients are required" });
  }

  try {
    const recipes: Recipe[] = await generateRecipes(userInput);

    if (!recipes || recipes.length === 0) {
      return res.status(404).json({ message: "No recipes generated." });
    }

    // Filter allergen-safe recipes
    const safeRecipes: Recipe[] = recipes.filter(
      (recipe: Recipe) => validateRecipes([recipe], userInput).valid
    );

    if (safeRecipes.length === 0) {
      return res
        .status(404)
        .json({ message: "All recipes contain allergens. No safe recipes." });
    }

    res.json({ recipes: safeRecipes });
  } catch (error: any) {
    console.error("Error generating recipes:", error.message);
    res.status(500).json({ message: "Error generating recipes" });
  }
});

export default router;

