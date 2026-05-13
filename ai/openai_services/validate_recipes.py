def validate_recipes(recipes: list, user_input: dict):
    """
    Validates AI-generated recipes against schema and allergy rules.

    FIX: Instead of rejecting the ENTIRE batch when one recipe fails,
    we now filter out only the invalid ones and return the rest.
    This prevents a single bad AI response from wiping out all results.
    """
    if not isinstance(recipes, list):
        return {"valid": False, "reason": "Recipes is not a list", "recipes": []}

    if len(recipes) == 0:
        return {"valid": False, "reason": "No recipes returned", "recipes": []}

    allergies = [a.lower() for a in user_input.get("allergies", [])]

    valid_recipes = []
    skipped = []

    for i, recipe in enumerate(recipes):
        label = f"Recipe {i + 1} ('{recipe.get('title', 'unknown')}')"

        # --- Schema checks ---
        if not isinstance(recipe.get("title"), str) or not recipe.get("title"):
            skipped.append(f"{label}: missing or invalid title")
            continue

        if not isinstance(recipe.get("shortDescription"), str):
            skipped.append(f"{label}: invalid shortDescription")
            continue

        if not isinstance(recipe.get("cookTimeMinutes"), (int, float)):
            skipped.append(f"{label}: invalid cookTimeMinutes")
            continue

        if not isinstance(recipe.get("ingredients", []), list):
            skipped.append(f"{label}: ingredients is not a list")
            continue

        if not isinstance(recipe.get("steps", []), list):
            skipped.append(f"{label}: steps is not a list")
            continue

        # --- Nutrition block check ---
        nutrition = recipe.get("nutrition")
        if not isinstance(nutrition, dict):
            skipped.append(f"{label}: missing nutrition block")
            continue

        if not isinstance(nutrition.get("calories"), (int, float)):
            skipped.append(f"{label}: invalid calories in nutrition")
            continue

        # --- Allergen check ---
        allergen_found = False
        for ing in recipe.get("ingredients", []):
            ing_name = ing.get("name", "").lower()
            for allergen in allergies:
                if allergen in ing_name:
                    skipped.append(f"{label}: contains allergen '{ing.get('name')}'")
                    allergen_found = True
                    break
            if allergen_found:
                break
        if allergen_found:
            continue

        # --- Step validation ---
        step_valid = True
        for step in recipe.get("steps", []):
            if (
                not isinstance(step.get("stepNumber"), int)
                or not isinstance(step.get("instruction"), str)
                or not isinstance(step.get("durationSeconds"), (int, float))
                or (
                    step.get("expectedTemp") is not None
                    and not isinstance(step.get("expectedTemp"), (int, float, str))
                )
            ):
                skipped.append(
                    f"{label}: invalid step {step.get('stepNumber', '?')}"
                )
                step_valid = False
                break
        if not step_valid:
            continue

        valid_recipes.append(recipe)

    if skipped:
        print(f"[validate_recipes] Skipped {len(skipped)} recipe(s): {skipped}")

    if not valid_recipes:
        return {
            "valid": False,
            "reason": f"All recipes failed validation: {skipped}",
            "recipes": [],
        }

    return {"valid": True, "recipes": valid_recipes}