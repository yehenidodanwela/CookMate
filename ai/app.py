import sys
import os
from flask import Flask, request, jsonify, send_from_directory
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

# ─────────────────────────────────────────────
# Load all recipes and vectorize on startup
# ─────────────────────────────────────────────
try:
    print("Loading recipes...")
    all_recipes = load_recipes()
    print(f"Loaded {len(all_recipes)} recipes.")

    print("Vectorizing recipes...")
    recipe_vectors, vectorizer = vectorize_recipes(all_recipes)
    print("Vectorization complete.")
except Exception as e:
    print(f"STARTUP ERROR: {e}")
    raise  # Crash loudly so Render shows the real error in logs

# ─────────────────────────────────────────────
# /health — used by Node keep-alive ping
# ─────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200

# ─────────────────────────────────────────────
# /images — Serve recipe images to the frontend
# ─────────────────────────────────────────────
@app.route("/images/<path:filename>", methods=["GET"])
def serve_image(filename):
    # Safely serves the images over HTTP so the frontend doesn't need them bundled
    images_dir = os.path.join(os.path.dirname(__file__), 'data', 'Images', 'images')
    return send_from_directory(images_dir, filename)

# ─────────────────────────────────────────────
# /recipes — main AI recipe generation endpoint
# ─────────────────────────────────────────────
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
    optional_ingredients = user_input.get("optionalIngredients", [])

    user_input_for_rec = {
        "selectedIngredients": selected_ingredients,
        "allergies": allergies,
    }

    # ─────────────────────────────────────────
    # Get top 5–6 recommended recipes
    # ─────────────────────────────────────────
    try:
        recommended_recipes = recommend_with_filters(
            user_input=user_input_for_rec,
            recipes=all_recipes,
            vectorizer=vectorizer,
            recipe_vectors=recipe_vectors,
            meal_type=user_input.get("meal_type", ""),
            cuisine=user_input.get("cuisine", ""),
            diet_tag=user_input.get("diet_tag", ""),
            top_n=6,
        )
    except Exception as e:
        print(f"[recommend_with_filters] Error: {e}")
        return jsonify({"message": "Failed to recommend recipes."}), 500

    if not recommended_recipes:
        return jsonify({
            "message": "No recipes found",
            "exactMatch": False,
            "recipes": []
        }), 200

    # ─────────────────────────────────────────
    # Generate step-by-step instructions (parallel)
    # ─────────────────────────────────────────
    try:
        recipes_with_steps = get_recipe_instructions(
            recommended_recipes,
            servings=servings,
            allergies=allergies,
            optional_ingredients=optional_ingredients,
            model="gpt-4o-mini",
            max_workers=4,
        )
    except Exception as e:
        print(f"[get_recipe_instructions] Error: {e}")
        return jsonify({"message": "Failed to generate recipe instructions."}), 500

    if not recipes_with_steps:
        return jsonify({
            "message": "Failed to generate recipe instructions",
            "exactMatch": False,
            "recipes": []
        }), 200

    # ─────────────────────────────────────────
    # Validate recipes
    # ─────────────────────────────────────────
    try:
        valid_result = validate_recipes(recipes_with_steps, user_input)
    except Exception as e:
        print(f"[validate_recipes] Error: {e}")
        return jsonify({"message": "Failed to validate recipes."}), 500

    if not valid_result["valid"]:
        return jsonify({
            "message": "No valid recipes found",
            "exactMatch": False,
            "recipes": []
        }), 200

    # ─────────────────────────────────────────
    # Add exactMatch, matchScore, userIngredients, additionalIngredients
    # ─────────────────────────────────────────
    matched_scores = {
        r.get("name", "").lower(): r.get("matchScore", 0)
        for r in recommended_recipes
    }

    recipe_images = {
        r.get("name", "").lower(): r.get("image", "")
        for r in recommended_recipes
    }

    for recipe in recipes_with_steps:
        recipe_ings = [ing["name"].lower() for ing in recipe.get("ingredients", [])]

        recipe["exactMatch"] = any(
            sel in ing for sel in selected_lower for ing in recipe_ings
        )
        recipe["matchScore"] = matched_scores.get(
            recipe.get("title", "").lower(),
            matched_scores.get(recipe.get("name", "").lower(), 0),
        )
        recipe["image"] = recipe_images.get(
            recipe.get("title", "").lower(),
            recipe_images.get(recipe.get("name", "").lower(), ""),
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
        "recipes": recipes_with_steps,
    })

# ─────────────────────────────────────────────
# Run Flask
# ─────────────────────────────────────────────
if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5002))
    print(f"Starting CookMate Flask API on port {port}...")
    app.run(debug=False, port=port, host="0.0.0.0")