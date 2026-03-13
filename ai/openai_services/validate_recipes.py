def validate_recipes(recipes: list, user_input: dict):
    if not isinstance(recipes, list):
        return {"valid": False, "reason": "Recipes is not a list"}

    if len(recipes) == 0:
        return {"valid": False, "reason": "No recipes returned"}

    allergies = [a.lower() for a in user_input.get("allergies", [])]

    for i, recipe in enumerate(recipes):
        if (
            not isinstance(recipe.get("title"), str) or
            not isinstance(recipe.get("shortDescription"), str) or
            not isinstance(recipe.get("cookTimeMinutes"), (int, float)) or
            not isinstance(recipe.get("dietTags", []), list) or
            not isinstance(recipe.get("ingredients", []), list) or
            not isinstance(recipe.get("steps", []), list)
        ):
            return {"valid": False, "reason": f"Recipe {i+1} has invalid schema"}

        # ADDED: validate nutrition block exists and has correct types
        nutrition = recipe.get("nutrition")
        if not isinstance(nutrition, dict):
            return {"valid": False, "reason": f"Recipe {i+1} is missing nutrition info"}
        if not isinstance(nutrition.get("calories"), (int, float)):
            return {"valid": False, "reason": f"Recipe {i+1} has invalid calories"}

        for ing in recipe.get("ingredients", []):
            ing_name = ing.get("name", "").lower()
            if any(allergen in ing_name for allergen in allergies):
                return {"valid": False, "reason": f"Recipe {i+1} contains allergen: {ing.get('name')}"}

        for step in recipe.get("steps", []):
            if (
                not isinstance(step.get("stepNumber"), int) or
                not isinstance(step.get("instruction"), str) or
                not isinstance(step.get("durationSeconds"), (int, float)) or
                (step.get("expectedTemp") is not None and
                 not isinstance(step.get("expectedTemp"), (int, float)))
            ):
                return {
                    "valid": False,
                    "reason": f"Recipe {i+1} has invalid step {step.get('stepNumber')}"
                }

    return {"valid": True}