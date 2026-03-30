import json


def build_recipe_instruction_prompt(
    recipes,
    allergies=None,
    optional_ingredients=None,
    servings=1
):
    allergies = allergies or []
    optional_ingredients = optional_ingredients or []

    minimal_recipes = [
        {
            "title": r.get("title"),
            "ingredients": r.get("ingredients"),
            "cuisine": r.get("cuisine"),
            "meal_type": r.get("meal_type"),
        }
        for r in recipes
    ]

    recipes_json = json.dumps(minimal_recipes, separators=(",", ":"))

    # FIX: was {{len(recipes)}} which printed literally as {len(recipes)}
    # Now uses f-string correctly with single braces for the count
    recipe_count = len(recipes)

    return f"""
Generate cooking instructions in JSON.

Rules:
- {servings} servings
- Max 6 steps per recipe
- Each step MUST be short (1 sentence)
- For steps involving a stove or pot (e.g., boil, saute, fry), include a specific temperature range in Celsius within the instruction text (e.g. '100°C - 110°C').
- Do NOT add a temperature range for any steps using an oven, baking, or roasting.
- Avoid allergies: {allergies}
- Use optional only if given: {optional_ingredients}
- Return EXACTLY {recipe_count} recipes

Recipes: {recipes_json}

Return JSON:
{{
  "recipes": [
    {{
      "title": "",
      "shortDescription": "",
      "cookTimeMinutes": 0,
      "servings": {servings},
      "ingredients": [{{"name": "", "quantity": ""}}],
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