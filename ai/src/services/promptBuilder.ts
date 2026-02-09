import { UserInput } from "./recipeValidator";

export function buildRecipePrompt(userInput: UserInput): string {
  const {
    selectedIngredients,
    dietPreferences,
    cuisine,
    mealType,
    servings,
    allergies
  } = userInput;

  return `
You are a professional Sri Lankan chef AI.

Generate between 3 to 6 DISTINCT recipes in STRICT JSON format.
Each recipe must be unique in steps, flavors, and cooking methods.
Include realistic expected cooking temperatures in Celsius for relevant steps.
Do NOT include explanations or extra text.

User Inputs:
Ingredients: ${selectedIngredients.join(", ")}
Dietary Preferences: ${dietPreferences.join(", ")}
Cuisine: ${cuisine}
Meal Type: ${mealType}
Servings: ${servings}
Exclude Allergens: ${allergies.join(", ")}

JSON Schema:
{
  "recipes": [
    {
      "title": "",
      "shortDescription": "",
      "cookTimeMinutes": 0,
      "servings": ${servings},
      "dietTags": [],
      "ingredients": [
        { "name": "", "quantity": "" }
      ],
      "steps": [
        {
          "stepNumber": 1,
          "instruction": "",
          "durationSeconds": 0,
          "expectedTemp": null
        }
      ]
    }
  ]
}

Rules:
- Use only the given ingredients
- Diet tags must match user preferences
- Each recipe must be unique
- Include realistic temperatures
- Output ONLY valid JSON
`;
}


