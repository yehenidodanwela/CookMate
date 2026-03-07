import sys
import os
from flask import Flask, request, jsonify

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.recommend_pipeline import recommend_with_filters, vectorize_recipes
from services.data_loader import load_recipes
from openai_services.recipe_instructions import get_recipe_instructions
from openai_services.validate_recipes import validate_recipes

app = Flask(__name__)

all_recipes = load_recipes()
recipe_vectors, vectorizer = vectorize_recipes(all_recipes)


@app.route("/recipes", methods=["POST"])
def generate_recipes():
    user_input = request.get_json()
    if not user_input:
        return jsonify({"message": "Invalid or missing request body"}), 400

    selected_ingredients = user_input.get("selectedIngredients", [])
    if not selected_ingredients:
        return jsonify({"message": "Ingredients are required"}), 400

    selected_lower = [i.lower() for i in selected_ingredients]

    user_input_for_rec = {
        "selectedIngredients": selected_ingredients,
        "allergies": user_input.get("allergies", [])
    }

    recommended_recipes = recommend_with_filters(
        user_input=user_input_for_rec,
        recipes=all_recipes,
        vectorizer=vectorizer,
        recipe_vectors=recipe_vectors,
        meal_type=user_input.get("meal_type", ""),
        cuisine=user_input.get("cuisine", ""),
        diet_tag=user_input.get("diet_tag", ""),
        top_n=5
    )

    if not recommended_recipes:
        return jsonify({
            "message": "No recipes found",
            "exactMatch": False,
            "recipes": []
        }), 200

    recipes_with_steps = get_recipe_instructions(recommended_recipes)

    if not recipes_with_steps:
        return jsonify({
            "message": "Failed to generate recipe instructions",
            "exactMatch": False,
            "recipes": []
        }), 200

    valid_result = validate_recipes(recipes_with_steps, user_input)
    if not valid_result["valid"]:
        return jsonify({
            "message": "No valid recipes found",
            "exactMatch": False,
            "recipes": []
        }), 200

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