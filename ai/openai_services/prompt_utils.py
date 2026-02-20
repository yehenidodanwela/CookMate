import json

def build_recipe_instruction_prompt(recipes: list) -> str:
    """
    Builds a prompt to send ML-generated recipes to OpenAI
    and get detailed step-by-step instructions in JSON format.
    """
    recipes_json = json.dumps(recipes, indent=2)
    
    return f"""
You are a professional Sri Lankan chef AI.
I already have some recipes with title, ingredients, cuisine, servings, and dietTags.
For each recipe, provide detailed step-by-step cooking instructions in JSON format.
Keep all original recipe data intact, just add "steps" for each recipe.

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

Rules:
- Keep all original data (title, ingredients, servings, etc.)
- Generate realistic step-by-step instructions for each recipe
- Output only valid JSON
"""