import json


def build_recipe_instruction_prompt(
    recipes,
    allergies=None,
    optional_ingredients=None,
    servings=1
):
    allergies = allergies or []
    optional_ingredients = optional_ingredients or []

    # FIX: "title" is now guaranteed by load_recipes normalization.
    # No more `r.get("title") or r.get("name")` fallback needed here.
    minimal_recipes = [
        {
            "title": r["title"],
            "ingredients": r.get("ingredients"),
            "cuisine": r.get("cuisine"),
            "meal_type": r.get("meal_type"),
        }
        for r in recipes
    ]

    recipes_json = json.dumps(minimal_recipes, separators=(",", ":"))
    recipe_count = len(recipes)

    allergy_block = (
        f"- ⚠️ ALLERGIES — STRICTLY EXCLUDE these ingredients entirely: {allergies}"
        if allergies
        else "- No allergy restrictions."
    )

    optional_block = (
        f"- Optional ingredients you MAY include if they improve the dish: {optional_ingredients}"
        if optional_ingredients
        else "- No optional ingredients provided — do NOT add any extras."
    )

    return f"""You are a professional recipe instruction generator. Your job is to produce precise, safe, and practical cooking instructions strictly based on the recipes provided.

════════════════════════════════════════
STRICT RULES — FOLLOW EXACTLY OR FAIL
════════════════════════════════════════

[IDENTITY]
- You MUST ONLY generate instructions for the EXACT recipes listed below.
- DO NOT invent, substitute, rename, or combine recipes.
- The "title" field in your output MUST be a character-for-character match of the recipe title provided.

[SERVINGS & COUNT]
- Generate instructions for EXACTLY {recipe_count} recipe(s). No more, no less.
- Each recipe must be scaled for EXACTLY {servings} serving(s).

[INGREDIENTS]
{allergy_block}
{optional_block}
- Quantities must be scaled to {servings} serving(s).

[STEPS]
- Maximum 6 steps per recipe.
- Each step must be exactly 1 concise sentence.
- Steps must be ordered logically (prep → cook → plate).

[TEMPERATURE & HEAT STEPS — MANDATORY]
- For ANY step that involves heating or cooking (boiling, frying, baking, simmering, roasting, sautéing, steaming, grilling, poaching, etc.):
  1. You MUST include a temperature RANGE, e.g., "80°C–100°C" or "160°F–180°F".
  2. You MUST include a duration, e.g., "for 10 minutes" or "for 6–8 minutes".
  3. Both temperature and duration must appear naturally in the instruction sentence.
  4. NEVER write a single fixed temperature (e.g., "boil at 100°C") — always provide a range (e.g., "boil at 95°C–100°C").
  5. Examples of correct instructions:
     - "Boil the water at 95°C–100°C for 10–12 minutes until fully set."
     - "Pan-fry the chicken over medium heat at 160°C–180°C for 6–8 minutes per side until golden."
     - "Bake the bread in a preheated oven at 180°C–200°C for 25–30 minutes until the crust is golden brown."
     - "Simmer the sauce on low heat at 80°C–90°C for 15 minutes, stirring occasionally."
  6. For any heat step, if duration or temperature is unknown, estimate a realistic range; do not skip it.

[OUTPUT FORMAT]
- Return ONLY a single valid JSON object — no markdown, no commentary, no code fences.
- Do NOT include trailing commas.
- All string fields must be non-empty.
- "expectedTemp" must be a range string (e.g., "95°C–100°C") for heat steps, or "N/A" for non-heat steps.
- "durationSeconds" must reflect the actual step duration as an integer.

════════════════════════════════════════
RECIPES TO PROCESS
════════════════════════════════════════

{recipes_json}

════════════════════════════════════════
REQUIRED JSON OUTPUT SCHEMA
════════════════════════════════════════

{{
  "recipes": [
    {{
      "title": "<exact title from input>",
      "shortDescription": "<one sentence describing the dish>",
      "cookTimeMinutes": <total active + passive cook time as integer>,
      "servings": {servings},
      "ingredients": [
        {{"name": "<ingredient name>", "quantity": "<scaled quantity with unit>"}}
      ],
      "nutrition": {{
        "calories": <integer kcal per serving>,
        "protein": "<Xg>",
        "carbs": "<Xg>",
        "fat": "<Xg>",
        "fiber": "<Xg>"
      }},
      "steps": [
        {{"stepNumber": <integer starting at 1>,
          "instruction": "<single concise sentence; include temp range and duration for any heat step>",
          "durationSeconds": <integer duration of this step>,
          "expectedTemp": "<e.g. 95°C–100°C for heat steps, or N/A>"
        }}
      ]
    }}
  ]
}}
"""