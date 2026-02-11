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
