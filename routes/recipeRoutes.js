import express from "express";
import { generateRecipes } from "../ai/recipeGenerator.js";
import { validateRecipes } from "../ai/recipeValidator.js";

const router = express.Router();

router.post("/recipes", async (req, res) => {
  const userInput = req.body;

  if (!userInput.selectedIngredients?.length)
    return res.status(400).json({ message: "Ingredients are required" });

  try {
    const recipes = await generateRecipes(userInput);
    if (!recipes || recipes.length === 0)
      return res.status(404).json({ message: "No recipes generated." });

    // Filter allergen-safe recipes
    const safeRecipes = recipes.filter(recipe => validateRecipes([recipe], userInput).valid);

    if (safeRecipes.length === 0)
      return res.status(404).json({ message: "All recipes contain allergens. No safe recipes." });

    res.json({ recipes: safeRecipes });
  } catch (error) {
    console.error("Error generating recipes:", error.message);
    res.status(500).json({ message: "Error generating recipes" });
  }
});

export default router;

