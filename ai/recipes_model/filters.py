def filter_recipes(recipes, meal_type=None, cuisine=None, diet_tag=None):
    filtered = recipes

    if meal_type:
        filtered = [r for r in filtered if r.get("meal_type") == meal_type]

    if cuisine:
        filtered = [r for r in filtered if r.get("cuisine") == cuisine]

    if diet_tag:
        filtered = [r for r in filtered if diet_tag in r.get("diet_tags", [])]

    return filtered
