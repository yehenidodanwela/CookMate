import re


def validate_recipes(recipes: list, user_input: dict):
    """
    Validates AI-generated recipes against schema and allergy rules.

    Filters out only invalid recipes and returns the rest, so a single bad
    AI response does not wipe out the whole batch.
    """
    if not isinstance(recipes, list):
        return {"valid": False, "reason": "Recipes is not a list", "recipes": []}

    if len(recipes) == 0:
        return {"valid": False, "reason": "No recipes returned", "recipes": []}

    allergies = [a.lower().strip() for a in user_input.get("allergies", [])]

    valid_recipes = []
    skipped = []

    for i, recipe in enumerate(recipes):
        label = f"Recipe {i + 1} ('{recipe.get('title', 'unknown')}')"

        # ── Schema checks ──────────────────────────────────────────────────

        if not isinstance(recipe.get("title"), str) or not recipe.get("title"):
            skipped.append(f"{label}: missing or invalid title")
            continue

        if not isinstance(recipe.get("shortDescription"), str) or not recipe.get("shortDescription"):
            skipped.append(f"{label}: invalid shortDescription")
            continue

        cook_time = recipe.get("cookTimeMinutes")
        if not isinstance(cook_time, (int, float)) or not (5 <= cook_time <= 180):
            skipped.append(
                f"{label}: cookTimeMinutes must be a number between 5 and 180, got {cook_time!r}"
            )
            continue

        if not isinstance(recipe.get("ingredients", []), list):
            skipped.append(f"{label}: ingredients is not a list")
            continue

        if not isinstance(recipe.get("steps", []), list):
            skipped.append(f"{label}: steps is not a list")
            continue

        # ── Nutrition block ────────────────────────────────────────────────

        nutrition = recipe.get("nutrition")
        if not isinstance(nutrition, dict):
            skipped.append(f"{label}: missing nutrition block")
            continue

        calories = nutrition.get("calories")
        if not isinstance(calories, (int, float)) or not (50 <= calories <= 1500):
            skipped.append(
                f"{label}: calories must be between 50 and 1500, got {calories!r}"
            )
            continue

        # ── Allergen check ─────────────────────────────────────────────────
        # Uses word-boundary matching to avoid false positives
        # (e.g. "nut" should not flag "coconut").

        allergen_found = False
        if allergies:
            for ing in recipe.get("ingredients", []):
                ing_name = ing.get("name", "").lower()
                for allergen in allergies:
                    pattern = r"\b" + re.escape(allergen) + r"\b"
                    if re.search(pattern, ing_name):
                        skipped.append(
                            f"{label}: contains allergen '{ing.get('name')}' (matched '{allergen}')"
                        )
                        allergen_found = True
                        break
                if allergen_found:
                    break
        if allergen_found:
            continue

        # ── Step validation ────────────────────────────────────────────────

        steps = recipe.get("steps", [])
        if not (3 <= len(steps) <= 6):
            skipped.append(
                f"{label}: must have 3–6 steps, got {len(steps)}"
            )
            continue

        step_valid = True
        for step in steps:
            instruction = step.get("instruction", "")
            duration = step.get("durationSeconds")
            expected_temp = step.get("expectedTemp")

            if not isinstance(step.get("stepNumber"), int):
                skipped.append(f"{label}: step {step.get('stepNumber', '?')} has invalid stepNumber")
                step_valid = False
                break

            if not isinstance(instruction, str) or not instruction.strip():
                skipped.append(f"{label}: step {step.get('stepNumber', '?')} has empty instruction")
                step_valid = False
                break

            if not isinstance(duration, (int, float)):
                skipped.append(f"{label}: step {step.get('stepNumber', '?')} has invalid durationSeconds")
                step_valid = False
                break

            if expected_temp is not None and not isinstance(expected_temp, (int, float, str)):
                skipped.append(f"{label}: step {step.get('stepNumber', '?')} has invalid expectedTemp")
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