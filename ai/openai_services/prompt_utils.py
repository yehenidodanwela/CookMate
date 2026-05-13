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
- "quantity" MUST always include a numeric value AND a unit (e.g. "2 cups", "100g", "1 tbsp").
- NEVER use vague quantities like "handful", "some", "a bit", or "to taste" — convert to a measurable amount.

[STEPS]
- Each recipe MUST have a MINIMUM of 3 steps and a MAXIMUM of 6 steps.
- Each step must be exactly 1 concise sentence.
- Steps must be ordered logically (prep → cook → plate).
- "instruction" must NEVER be an empty string — every step must describe a concrete action.

[DURATION RULES]
- "durationSeconds" must be 0 for active hands-on steps where the user is doing 
  something in real time (chopping, dicing, slicing, mixing, whisking, seasoning, 
  garnishing, plating, serving).
- "durationSeconds" must NEVER be 0 for any passive waiting step where the user 
  walks away and waits (boiling, frying, baking, simmering, roasting, steaming, 
  marinating, resting, chilling, pressure cooking, dough rising).
- For passive waiting steps, estimate duration realistically:
    e.g. boiling eggs = 720s, pan-frying chicken = 480s, baking = 1800s,
         simmering sauce = 900s, marinating = 3600s, resting meat = 300s.

[TEMPERATURE & HEAT STEPS — CRITICAL]
For ANY step involving heat (boiling, frying, baking, simmering, roasting, sautéing, steaming, etc.):
  ✅ You MUST state a temperature RANGE (not a single value). Format: "X to Y°C" or "X to Y°F".
  ✅ You MUST state the duration. Format: "for X minutes" or "for X–Y minutes".
  ✅ Both must appear naturally within the instruction sentence itself.
  ❌ NEVER write a single temperature (e.g., "at 100°C") — always a range (e.g., "at 95°C to 100°C").

  Examples of CORRECT heat step instructions:
  - "Boil the eggs in water heated to 95°C–100°C for 10–12 minutes until fully set."
  - "Pan-fry the chicken over medium heat at 160°C–180°C for 6–8 minutes per side until golden."
  - "Bake the bread in a preheated oven at 180°C–200°C for 25–30 minutes until the crust is golden brown."
  - "Simmer the sauce on low heat at 80°C–90°C for 15 minutes, stirring occasionally."

[NUTRITION]
- All values must be realistic estimates based on standard serving sizes.
- "calories" must be an integer between 50 and 1500 per serving — NEVER 0.
- "protein", "carbs", "fat", "fiber" must use format "Xg" (e.g. "12g") — NEVER all zero.

[COOK TIME]
- "cookTimeMinutes" must equal the SUM of all passive step durationSeconds divided by 60, rounded to nearest integer.
- Active hands-on steps (durationSeconds = 0) are excluded from this sum.
- It must be between 5 and 180.

[SHORT DESCRIPTION]
- "shortDescription" must be exactly 1 sentence between 10 and 25 words describing the dish.

[OUTPUT FORMAT]
- Return ONLY a single valid JSON object — no markdown, no commentary, no code fences.
- Do NOT include trailing commas.
- All string fields must be non-empty.
- "expectedTemp" must be a range string (e.g., "95°C–100°C") for heat steps, or "N/A" for non-heat steps.
- For marinating, resting, or chilling steps that have durationSeconds > 0 but no heat, 
  "expectedTemp" must be "N/A".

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
      "shortDescription": "<1 sentence, 10–25 words describing the dish>",
      "cookTimeMinutes": <sum of passive step durations in minutes, integer 5–180>,
      "servings": {servings},
      "ingredients": [
        {{"name": "<ingredient name>", "quantity": "<numeric value + unit, e.g. 2 cups>"}}
      ],
      "nutrition": {{
        "calories": <integer 50–1500 per serving>,
        "protein": "<Xg>",
        "carbs": "<Xg>",
        "fat": "<Xg>",
        "fiber": "<Xg>"
      }},
      "steps": [
        {{
          "stepNumber": <integer starting at 1>,
          "instruction": "<single concrete sentence; include temp range and duration for any heat step>",
          "durationSeconds": <0 for active hands-on steps | realistic integer for passive waiting steps>,
          "expectedTemp": "<95°C–100°C for heat steps | N/A for non-heat or active steps>"
        }}
      ]
    }}
  ]
}}
"""