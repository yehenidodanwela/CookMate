import sys
import os

# Add current folder to Python path so imports work
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, request, jsonify

# OpenAI and validation imports
from openai_services.recipe_instructions import get_recipe_instructions
from openai_services.validate_recipes import validate_recipes

# Recommendation imports
from services.recommend_pipeline import recommend_with_filters, vectorize_recipes
from services.data_loader import load_recipes  # make sure this returns a list of recipe dicts

app = Flask(__name__)

# ---------- 1️⃣ Load all recipes and precompute vectors ----------
all_recipes = load_recipes()  # returns a list of recipe dicts
recipe_vectors, vectorizer = vectorize_recipes(all_recipes)

# ---------- 2️⃣ Flask route ----------
@app.route("/recipes", methods=["POST"])
def generate_recipes():
    user_input = request.get_json()

    # 1️⃣ Check for ingredients
    if not user_input.get("selectedIngredients"):
        return jsonify({"message": "Ingredients are required"}), 400

    # 2️⃣ Convert to format expected by recommendation pipeline
    user_input_for_rec = {
        "ingredients": user_input.get("selectedIngredients", []),
        "cuisine": user_input.get("cuisine", ""),
        "meal_type": user_input.get("meal_type", ""),
        "diet_tag": user_input.get("diet_tag", "")
    }

    # 3️⃣ Get top recipes via cosine similarity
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
        return jsonify({"message": "No recipes found matching your input"}), 404

    # 4️⃣ Send ONLY recommended recipes to OpenAI to generate steps
    recipes_with_steps = get_recipe_instructions(recommended_recipes)

    # 5️⃣ Validate the final recipes
    valid_result = validate_recipes(recipes_with_steps, user_input)  # use original user_input here
    if not valid_result["valid"]:
        return jsonify({"message": "No valid recipes found"}), 404

    # 6️⃣ Return the enriched recipes
    return jsonify({"recipes": recipes_with_steps})


# ---------- 3️⃣ Run the Flask app ----------
if __name__ == "__main__":
    print("Starting CookMate Flask API...")
    app.run(debug=True)