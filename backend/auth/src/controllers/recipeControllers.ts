import { Response } from "express";
import { AuthenticatedRequest, ApiResponse } from "../types";

const FLASK_AI_URL = process.env.FLASK_AI_URL ?? "http://localhost:5002";

export const generateRecipes = async (
  req: AuthenticatedRequest,
  res: Response<ApiResponse>
): Promise<void> => {
  try {
    const {
      selectedIngredients,
      allergies,
      servings,
      meal_type,
      cuisine,
      diet_tag,
    } = req.body;

    if (!selectedIngredients || selectedIngredients.length === 0) {
      res.status(400).json({
        success: false,
        message: "selectedIngredients are required.",
      });
      return;
    }

    const flaskResponse = await fetch(`${FLASK_AI_URL}/recipes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        selectedIngredients,
        allergies: allergies ?? [],
        servings: servings ?? 1,
        meal_type: meal_type ?? "",
        cuisine: cuisine ?? "",
        diet_tag: diet_tag ?? "",
      }),
    });

    if (!flaskResponse.ok) {
      const errorData = await flaskResponse.json().catch(() => ({}));
      res.status(502).json({
        success: false,
        message: (errorData as any).message ?? "Flask AI server error.",
      });
      return;
    }

    const recipeData = await flaskResponse.json();

    res.status(200).json({
      success: true,
      message: "Recipes generated successfully.",
      data: recipeData,
    });
  } catch (error) {
    console.error("generateRecipes error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate recipes. Make sure Flask AI server is running.",
    });
  }
};