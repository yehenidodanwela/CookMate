import sys
import os
from flask import Flask, request, jsonify

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.recommend_pipeline import recommend_with_filters, vectorize_recipes
from services.data_loader import load_recipes
from openai_services.recipe_instructions import get_recipe_instructions
from openai_services.validate_recipes import validate_recipes

app = Flask(__name__)

# Load recipes and vectors
all_recipes = load_recipes()
recipe_vectors, vectorizer = vectorize_recipes(all_recipes)


def filter_allergens(recipes, allergies):
    allergies = [a.lower() for a in allergies or []]
    if not allergies:
        return recipes
    filtered = []
    for r in recipes:
        recipe_ingredients = [i["name"].lower() for i in r.get("ingredients", []) if "name" in i]
        if not any(a in recipe_ingredients for a in allergies):
            filtered.append(r)
    return filtered


@app.route("/recipes", methods=["POST"])
def generate_recipes():
    user_input = request.get_json()
    selected_ingredients = user_input.get("selectedIngredients", [])

    if not selected_ingredients:
        return jsonify({"message": "Ingredients are required"}), 400

    selected_lower = [i.lower() for i in selected_ingredients]

    user_input_for_rec = {
        "selectedIngredients": selected_ingredients,
        "cuisine": user_input.get("cuisine", ""),
        "meal_type": user_input.get("meal_type", ""),
        "diet_tag": user_input.get("diet_tag", ""),
        "allergies": user_input.get("allergies", [])
    }

    recommended_recipes = recommend_with_filters(
        user_input=user_input_for_rec,
        recipes=all_recipes,
        vectorizer=vectorizer,
        recipe_vectors=recipe_vectors,
        meal_type=user_input_for_rec.get("meal_type"),
        cuisine=user_input_for_rec.get("cuisine"),
        diet_tag=user_input_for_rec.get("diet_tag"),
        top_n=5
    )

    if not recommended_recipes:
        return jsonify({
            "message": "No recipes found",
            "exactMatch": False,
            "recipes": []
        }), 200

    # Filter allergens again
    safe_recipes = filter_allergens(recommended_recipes, user_input.get("allergies", []))
    if not safe_recipes:
        return jsonify({
            "message": "No recipes available after allergy filtering",
            "exactMatch": False,
            "recipes": []
        }), 200

    # Generate steps
    recipes_with_steps = get_recipe_instructions(safe_recipes)

    # Adjust servings
    servings = user_input.get("servings")
    if servings:
        for r in recipes_with_steps:
            original_servings = r.get("servings", 1)
            for ing in r.get("ingredients", []):
                if "quantity" in ing and isinstance(ing["quantity"], (int, float)):
                    ing["quantity"] *= servings / original_servings
            r["servings"] = servings

    # Validate recipes
    valid_result = validate_recipes(recipes_with_steps, user_input)
    if not valid_result["valid"]:
        return jsonify({
            "message": "No valid recipes found",
            "exactMatch": False,
            "recipes": []
        }), 200

    # exactMatch = True if at least one selected ingredient exists
    all_recipe_ingredients = set()
    for r in recipes_with_steps:
        for ing in r.get("ingredients", []):
            all_recipe_ingredients.add(ing["name"].lower())

    exact_match = any(
        any(sel in recipe_ing for recipe_ing in all_recipe_ingredients)
        for sel in selected_lower
    )

    return jsonify({
        "exactMatch": exact_match,
        "recipes": recipes_with_steps
    })


if __name__ == "__main__":
    print("Starting CookMate Flask API...")
    app.run(debug=True)