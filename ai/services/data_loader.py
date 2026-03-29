import json
from pathlib import Path

DATA_PATH = Path(__file__).parent.parent / "data" / "raw" / "recipes_sample.json"   #This creates the full path to your JSON file.

def load_recipes()-> list:         #This function loads the recipes from the JSON file and returns them as a list.
    with open(DATA_PATH, "r",encoding="utf-8") as f:
        recipes = json.load(f)
    return recipes