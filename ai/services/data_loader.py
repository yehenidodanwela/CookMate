import json
from pathlib import Path

DATA_PATH = Path(__file__).parent.parent / "data" / "raw" / "recipes_sample.json"

def load_recipes()-> list:
    with open(DATA_PATH, "r") as f:
        recipes = json.load(f)
    return recipes