import { Response } from "express";
import { AuthenticatedRequest, ApiResponse } from "../types";
import { db } from "../config/firebase";  // Ensure Firestore is configured

const FLASK_AI_URL = process.env.FLASK_AI_URL ?? "http://127.0.0.1:5002";

const PLAN_LIMITS = {
  free: 10,
  pro: 100,  // "Next plan" as "pro"
  premium: Infinity,
};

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

    // Check user plan and usage limits
    const uid = req.uid!;
    const userUsageRef = db.collection("user_usage").doc(uid);
    const userUsageDoc = await userUsageRef.get();

    if (!userUsageDoc.exists) {
      // Initialize new user with default free plan
      await userUsageRef.set({
        plan: "free",
        recipe_generations_used: 0,
        last_reset: Date.now(),
      });
    }

    const userData = userUsageDoc.data() || { plan: "free", recipe_generations_used: 0 };
    const { plan, recipe_generations_used } = userData;
    const limit = PLAN_LIMITS[plan as keyof typeof PLAN_LIMITS] || 10;

    if (recipe_generations_used >= limit) {
      res.status(429).json({
        success: false,
        message: `You've reached your ${plan} plan limit (${limit} generations). Upgrade to unlock more.`,
      });
      return;
    }

    // Proceed with Flask AI call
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

    // Increment usage count after successful generation
    await userUsageRef.update({
      recipe_generations_used: recipe_generations_used + 1,
    });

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