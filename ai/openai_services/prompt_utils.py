import json


def build_recipe_instruction_prompt(
    recipes: list,
    allergies: list = [],
    optional_ingredients: list = None,
    servings: int = 1
) -> str:
    recipes_json = json.dumps(recipes, indent=2)
    allergies = allergies or []
    optional_ingredients = optional_ingredients or []

    return f"""
You are a professional Sri Lankan chef AI.
I have some recipes with name, ingredients, cuisine, meal_type and diet_tags.
For each recipe, generate detailed step-by-step cooking instructions in JSON format.

Rules:
- The user wants {servings} servings
- Decide appropriate ingredient quantities for exactly {servings} servings
- Do NOT add any new ingredients except optional ones: {optional_ingredients}
- Avoid any ingredients in the allergy list: {allergies}
- If shortDescription is missing or empty, generate one — one sentence describing the dish
- If shortDescription already exists in the recipe, keep it exactly as is
- You MUST return the same number of recipes as provided. Do not drop any.
- Estimate nutritional information per serving based on the ingredients and quantities

Here are the recipes:
{recipes_json}

Output JSON must follow this schema exactly:
{{
  "recipes": [
    {{
      "title": "",
      "shortDescription": "",
      "cookTimeMinutes": 0,
      "servings": {servings},
      "dietTags": [],
      "ingredients": [
        {{ "name": "", "quantity": "" }}
      ],
      "nutrition": {{
        "calories": 0,
        "protein": "",
        "carbs": "",
        "fat": "",
        "fiber": ""
      }},
      "steps": [
        {{
          "stepNumber": 1,
          "instruction": "",
          "durationSeconds": 0,
          "expectedTemp": null
        }}
      ]
    }}
  ]
}}
"""