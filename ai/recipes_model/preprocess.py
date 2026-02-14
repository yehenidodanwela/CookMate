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
    Clean and normalize a single recipe dictionary.
    """
    return {
        "name": recipe.get("name", "").strip(),
        "ingredients": [i.strip().lower() for i in recipe.get("ingredients", [])],
        "cuisine": recipe.get("cuisine", "").strip().lower(),
        "meal_type": normalize_meal(recipe.get("meal_type")),
        "diet_tags": [tag.lower() for tag in recipe.get("diet_tags", [])],
    }
