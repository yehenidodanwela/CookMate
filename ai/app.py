import sys
import os

# Add current folder to Python path so imports work
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from flask import Flask, request, jsonify
from openai_services.recipe_instructions import get_recipe_instructions
from openai_services.validate_recipes import validate_recipes

app = Flask(__name__)

@app.route("/recipes", methods=["POST"])
def generate_recipes():
    user_input = request.get_json()

    if not user_input.get("selectedIngredients"):
        return jsonify({"message": "Ingredients are required"}), 400

    # Step 1: Get AI-generated instructions
    recipes_with_steps = get_recipe_instructions([user_input])

    # Step 2: Validate recipes
    valid_result = validate_recipes(recipes_with_steps, user_input)
    if not valid_result["valid"]:
        return jsonify({"message": "No valid recipes found"}), 404

    return jsonify({"recipes": recipes_with_steps})

if __name__ == "__main__":
    app.run(debug=True)