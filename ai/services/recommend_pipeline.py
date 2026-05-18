import json
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from recipes_model.preprocess import preprocess_recipe

def recipe_to_text(recipe: dict) -> str:
    recipe = preprocess_recipe(recipe)
    ingredients = " ".join(recipe["ingredients"])
    cuisine = recipe["cuisine"]
    meal_type = recipe["meal_type"]
    return f"{ingredients} {cuisine} {meal_type}"

def vectorize_recipes(recipes: list):
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectorizer = TfidfVectorizer(stop_words="english")
    vectors = vectorizer.fit_transform(texts)
    return vectors, vectorizer

def transform_recipes(recipes: list, vectorizer):
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectors = vectorizer.transform(texts)
    return vectors

def ingredient_overlap_score(recipe: dict, selected_ingredients: list) -> float:
    """
    Fraction of user-selected ingredients that appear in the recipe.
    Uses substring matching so "chicken" matches "chicken breast" etc.
    """
    if not selected_ingredients:
        return 0.0
    recipe_ings = [i.lower() for i in recipe.get("ingredients", [])]
    selected = [i.lower() for i in selected_ingredients]
    matched = 0
    for sel in selected:
        if any(sel in ing or ing in sel for ing in recipe_ings):
            matched += 1
    return matched / len(selected)

def combined_score(recipe: dict, selected_ingredients: list, tfidf_score: float) -> float:
    """
    85% ingredient overlap + 15% TF-IDF.
    Overlap dominates so exact ingredient matches always rank above
    recipes that just happen to share exotic TF-IDF terms (saffron, za'atar).
    """
    overlap = ingredient_overlap_score(recipe, selected_ingredients)
    return (0.85 * overlap) + (0.15 * tfidf_score)

def filter_allergens(recipes: list, allergies: list) -> list:
    allergies = [a.lower() for a in allergies or []]
    if not allergies:
        return recipes
    safe_recipes = []
    for recipe in recipes:
        recipe_ingredients = [i.lower() for i in recipe.get("ingredients", [])]
        if not any(allergen in ing for allergen in allergies for ing in recipe_ingredients):
            safe_recipes.append(recipe)
        else:
            matched = [ing for allergen in allergies for ing in recipe_ingredients if allergen in ing]
            # FIX: use "title" only — normalized at load time, no more name/title split
            print(f"[allergy filter] Excluded '{recipe['title']}' — contains: {matched}")
    return safe_recipes

def filter_by_selected_ingredients(recipes: list, selected_ingredients: list) -> list:
    selected_lower = [s.lower() for s in selected_ingredients or []]
    filtered = []
    for r in recipes:
        recipe_ings = [i.lower() for i in r.get("ingredients", [])]
        if any(sel in ing for sel in selected_lower for ing in recipe_ings):
            filtered.append(r)
    return filtered

def recommend_from_user_input(user_input: dict,
                              recipes: list,
                              vectorizer,
                              recipe_vectors,
                              top_n=5):
    """
    Ranks recipes using combined overlap + TF-IDF score.
    Attaches matchScore (0.0 to 1.0) to each recipe for frontend use.
    """
    selected_ingredients = user_input.get("selectedIngredients", [])
    ingredients = " ".join(selected_ingredients)
    cuisine = user_input.get("cuisine", "")
    meal_type = user_input.get("meal_type", "")

    user_text = f"{ingredients} {cuisine} {meal_type}"
    user_vec = vectorizer.transform([user_text])
    tfidf_scores = cosine_similarity(user_vec, recipe_vectors).flatten()

    scores = [
        combined_score(recipes[i], selected_ingredients, tfidf_scores[i])
        for i in range(len(recipes))
    ]

    top_indices = np.argsort(scores)[::-1]

    results = []
    seen_titles = set()
    for i in top_indices:
        recipe = dict(recipes[i])
        title = recipe.get("title", "").strip().lower()
        
        # Prevent recommending the exact same recipe multiple times
        if title in seen_titles:
            continue
        seen_titles.add(title)
        
        recipe["matchScore"] = round(float(scores[i]), 2)

        overlap = ingredient_overlap_score(recipe, selected_ingredients)
        print(f"[ranking] '{recipe['title']}' overlap={overlap:.2f} tfidf={tfidf_scores[i]:.2f} combined={scores[i]:.2f}")

        results.append(recipe)
        
        if len(results) >= top_n:
            break

    return results

def recommend_with_filters(user_input: dict,
                           recipes: list,
                           vectorizer,
                           recipe_vectors,
                           meal_type=None,
                           cuisine=None,
                           diet_tag=None,
                           top_n=5):
    """
    Full recommendation pipeline:
    1. Filter out allergens (STRICT)
    2. Filter by diet_tag (STRICT)
    3. Filter by meal_type and cuisine (Try AND, fallback to OR, then ignore)
    4. Filter by selected ingredients
    5. Rank using combined overlap + TF-IDF score
    """
    selected_ingredients = user_input.get("selectedIngredients", [])
    if not selected_ingredients:
        return []

    user_meal_type = (meal_type or "").strip().lower()
    user_cuisine = (cuisine or "").strip().lower()
    user_diet_tag = (diet_tag or "").strip().lower()

    # Always strictly filter out allergens
    safe_recipes = filter_allergens(recipes, user_input.get("allergies", []))

    # Always strictly filter by diet_tag (e.g., gluten-free, vegan)
    if user_diet_tag:
        diet_filtered = []
        for r in safe_recipes:
            r_diet_tags = [t.strip().lower() for t in r.get("diet_tags", [])]
            if user_diet_tag in r_diet_tags:
                diet_filtered.append(r)
        safe_recipes = diet_filtered

    if not safe_recipes:
        return []

    filtered = []
    # Try strict AND match for meal_type and cuisine
    for r in safe_recipes:
        r_meal = r.get("meal_type", "").strip().lower()
        r_cuisine = r.get("cuisine", "").strip().lower()

        if (not user_meal_type or r_meal == user_meal_type) and \
           (not user_cuisine or r_cuisine == user_cuisine):
            filtered.append(r)

    # If strict AND gives nothing, fallback to relaxed OR match for meal/cuisine
    if not filtered and (user_meal_type or user_cuisine):
        for r in safe_recipes:
            r_meal = r.get("meal_type", "").strip().lower()
            r_cuisine = r.get("cuisine", "").strip().lower()

            if (user_meal_type and r_meal == user_meal_type) or \
               (user_cuisine and r_cuisine == user_cuisine):
                filtered.append(r)

    # If still empty, drop the meal/cuisine filters and just use all safe recipes 
    # (that already passed the strict diet & allergy checks)
    if not filtered:
        filtered = safe_recipes

    # Filter out anything that doesn't at least match some ingredients
    filtered_by_ingredients = filter_by_selected_ingredients(filtered, selected_ingredients)

    # If ingredient filter removes everything else but we had safe recipes, fallback to those
    if not filtered_by_ingredients:
        filtered_by_ingredients = filtered

    if not filtered_by_ingredients:
        return []

    print(f"[pipeline] Final pool before ranking: {len(filtered_by_ingredients)} recipes")

    vectors_filtered = transform_recipes(filtered_by_ingredients, vectorizer)
    return recommend_from_user_input(
        user_input, filtered_by_ingredients, vectorizer, vectors_filtered, top_n=top_n
    )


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
