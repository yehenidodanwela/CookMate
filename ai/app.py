import sys
import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv

load_dotenv() 

sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from services.recommend_pipeline import recommend_with_filters, vectorize_recipes
from services.data_loader import load_recipes
from openai_services.recipe_instructions import get_recipe_instructions
from openai_services.validate_recipes import validate_recipes


app = Flask(__name__)
CORS(app) # Enable CORS for all routes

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
    servings = user_input.get("servings") or 1
    allergies = user_input.get("allergies", [])

    user_input_for_rec = {
        "selectedIngredients": selected_ingredients,
        "allergies": allergies,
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

    recipes_with_steps = get_recipe_instructions(
        recommended_recipes,
        servings=servings,
        allergies=allergies
    )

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

    matched_scores = {
        r.get("name", "").lower(): r.get("matchScore", 0)
        for r in recommended_recipes
    }

    for recipe in recipes_with_steps:
        recipe_ings = [ing["name"].lower() for ing in recipe.get("ingredients", [])]

        recipe["exactMatch"] = any(
            sel in ing for sel in selected_lower for ing in recipe_ings
        )
        recipe["matchScore"] = matched_scores.get(
            recipe.get("title", "").lower(),
            matched_scores.get(recipe.get("name", "").lower(), 0)
        )

        user_has = []
        additional = []
        for ing in recipe.get("ingredients", []):
            if any(sel in ing["name"].lower() for sel in selected_lower):
                user_has.append(ing)
            else:
                additional.append(ing)
        recipe["userIngredients"] = user_has
        recipe["additionalIngredients"] = additional

    overall_exact_match = any(r.get("exactMatch", False) for r in recipes_with_steps)

    return jsonify({
        "exactMatch": overall_exact_match,
        "recipes": recipes_with_steps
    })


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5002))
    print(f"Starting CookMate Flask API on port {port}...")
    app.run(debug=False, port=port, host="0.0.0.0")