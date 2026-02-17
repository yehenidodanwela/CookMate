def validate_recipes(recipes: list, user_input: dict):
    if not isinstance(recipes, list):
        return {"valid": False, "reason": "Recipes is not a list"}

    for i, recipe in enumerate(recipes):
        # Schema check
        if (
            not isinstance(recipe.get("title"), str) or
            not isinstance(recipe.get("shortDescription"), str) or
            not isinstance(recipe.get("cookTimeMinutes"), (int, float)) or
            recipe.get("servings") != user_input.get("servings") or
            not isinstance(recipe.get("dietTags", []), list) or
            not isinstance(recipe.get("ingredients", []), list) or
            not isinstance(recipe.get("steps", []), list)
        ):
            return {"valid": False, "reason": f"Recipe {i+1} has invalid schema"}

        # Allergens check
        for ing in recipe.get("ingredients", []):
            if ing.get("name") in user_input.get("allergies", []):
                return {"valid": False, "reason": f"Recipe {i+1} contains allergen: {ing.get('name')}"}

        # Steps check
        for step in recipe.get("steps", []):
            if (
                not isinstance(step.get("stepNumber"), int) or
                not isinstance(step.get("instruction"), str) or
                not isinstance(step.get("durationSeconds"), (int, float)) or
                (step.get("expectedTemp") is not None and not isinstance(step.get("expectedTemp"), (int, float)))
            ):
                return {"valid": False, "reason": f"Recipe {i+1} has invalid step {step.get('stepNumber')}"}

    return {"valid": True}
