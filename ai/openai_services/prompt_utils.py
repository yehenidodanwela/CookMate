import json

def build_recipe_instruction_prompt(recipes: list, allergies: list = [], optional_ingredients: list = None, servings: int = 1) -> str:
    """
    Builds prompt to generate step-by-step instructions for OpenAI.
    - Allergies are avoided
    - Optional ingredients are allowed (like lime/lemon)
    - Quantities adjusted for servings
    """
    recipes_json = json.dumps(recipes, indent=2)
    allergies = allergies or []
    optional_ingredients = optional_ingredients or []

    return f"""
You are a professional Sri Lankan chef AI.
I have some recipes with title, ingredients, cuisine, servings, and dietTags.
For each recipe, provide detailed step-by-step cooking instructions in JSON format.
- Do NOT add any new ingredients except optional ones: {optional_ingredients}
- Avoid any ingredients in the allergy list: {allergies}
- Adjust ingredient quantities for {servings} servings
- Keep all original recipe data intact, just add "steps"

Here are the recipes:
{recipes_json}

Output JSON should follow this schema:
{{
  "recipes": [
    {{
      "title": "",
      "shortDescription": "",
      "cookTimeMinutes": 0,
      "servings": 0,
      "dietTags": [],
      "ingredients": [
        {{ "name": "", "quantity": "" }}
      ],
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