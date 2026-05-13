MEAL_MAP = {
    "afternoon snack": "snack",
    "snack": "snack",
    "breakfast": "breakfast",
    "lunch": "lunch",
    "dinner": "dinner",
    "appetizer": "appetizer",
    "dessert": "dessert",
    "brunch": "brunch",
}


def normalize_meal(meal: str) -> str:
    if not meal:
        return "unknown"
    meal = meal.strip().lower()
    return MEAL_MAP.get(meal, meal)


def preprocess_recipe(recipe: dict) -> dict:
    """
    FIX: Now reads "title" consistently (load_recipes guarantees it exists).
    Previously read "name", which broke recipes that only had "title" in the dataset.
    """
    base = dict(recipe)
    base.update({
        "title": recipe.get("title", "").strip(),      # canonical field
        "name": recipe.get("title", "").strip(),       # keep in sync for safety
        "ingredients": [i.strip().lower() for i in recipe.get("ingredients", [])],
        "cuisine": recipe.get("cuisine", "").strip().lower(),
        "meal_type": normalize_meal(recipe.get("meal_type")),
        "diet_tags": [tag.lower() for tag in recipe.get("diet_tags", [])],
    })
    return base