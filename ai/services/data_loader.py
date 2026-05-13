import json
from pathlib import Path

DATA_PATH = Path(__file__).parent.parent / "data" / "raw" / "recipes_sample.json"


def load_recipes() -> list:
    """
    Loads recipes from the JSON file and normalizes the title field.

    FIX: Some recipes in the dataset use "name" instead of "title".
    We normalize everything to "title" here at load time so that all
    downstream code (recommender, prompt builder, validator, metadata mapper)
    can safely use recipe["title"] without scattered `name or title` fallbacks.
    """
    with open(DATA_PATH, "r", encoding="utf-8") as f:
        recipes = json.load(f)

    for r in recipes:
        # If "title" is missing or empty, promote "name" into it
        if not r.get("title"):
            r["title"] = r.get("name", "").strip()

        # Always keep "name" in sync so nothing breaks if old code reads it
        if not r.get("name"):
            r["name"] = r["title"]

    return recipes