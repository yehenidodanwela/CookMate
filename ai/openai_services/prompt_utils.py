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

    return f"""
Generate cooking instructions in JSON.

Rules:
- {servings} servings
- Max 6 steps per recipe
- Each step MUST be short (1 sentence)
- Avoid allergies: {allergies}
- Use optional only if given: {optional_ingredients}
- Return EXACTLY {{len(recipes)}} recipes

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
      "nutrition": {{"calories":0}},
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