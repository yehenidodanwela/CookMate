import json
from pathlib import Path
from services.preprocess import preprocess_recipe

DATA_PATH = Path(__file__).parent.parent / "data" / "raw" / "recipes_sample.json"


def load_recipes() -> list:
    """Load and preprocess all recipes from the JSON data file."""
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        recipes = json.load(f)

    assert isinstance(recipes, list) and len(recipes) > 0, (
        f"recipes_sample.json loaded empty or is not a list — check path: {DATA_PATH}"
    )

    return [preprocess_recipe(r) for r in recipes]