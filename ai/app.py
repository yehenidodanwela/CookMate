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
CORS(app)

FLASK_BASE_URL = os.environ.get("FLASK_BASE_URL", "http://localhost:5002")
PLACEHOLDER_IMAGE = f"{FLASK_BASE_URL}/images/placeholder.jpg"

# ─────────────────────────────────────────────
# Load and vectorize all recipes on startup
# ─────────────────────────────────────────────
try:
    print("Loading recipes...")
    all_recipes = load_recipes()  # asserts non-empty internally
    print(f"Loaded {len(all_recipes)} recipes.")

    print("Vectorizing recipes...")
    recipe_vectors, vectorizer = vectorize_recipes(all_recipes)
    print("Vectorization complete.")
except Exception as e:
    print(f"STARTUP ERROR: {e}")
    raise  # Crash loudly so the host shows the real error in logs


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
    images_dir = os.path.join(os.path.dirname(__file__), "data", "Images", "images")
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
    # Step 1: Get top 5–6 recommended recipes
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
        return jsonify({"message": "No recipes found", "exactMatch": False, "recipes": []}), 200

    # ─────────────────────────────────────────
    # Step 2: Generate step-by-step instructions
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
        return jsonify({"message": "Failed to generate recipe instructions", "exactMatch": False, "recipes": []}), 200

    # ─────────────────────────────────────────
    # Step 3: Validate recipes (filters invalid ones, keeps the rest)
    # ─────────────────────────────────────────
    try:
        valid_result = validate_recipes(recipes_with_steps, user_input)
    except Exception as e:
        print(f"[validate_recipes] Error: {e}")
        return jsonify({"message": "Failed to validate recipes."}), 500

    if not valid_result["valid"]:
        return jsonify({"message": "No valid recipes found", "exactMatch": False, "recipes": []}), 200

    recipes_with_steps = valid_result["recipes"]

    # ─────────────────────────────────────────
    # Step 4: Attach metadata — exactMatch, matchScore, image URL,
    #         userIngredients, additionalIngredients
    # ─────────────────────────────────────────
    try:
        # Build lookup dicts indexed by both "name" and "title" (lowercased)
        # so we tolerate minor key differences between pipeline stages.
        matched_scores = {}
        recipe_images = {}
        for r in recommended_recipes:
            for key in (r.get("name"), r.get("title")):
                if key:
                    k = str(key).lower()
                    matched_scores[k] = r.get("matchScore", 0)
                    recipe_images[k] = r.get("image", "")

        for recipe in recipes_with_steps:
            recipe_title = str(recipe.get("title") or "").lower()
            recipe_name = str(recipe.get("name") or "").lower()

            recipe_ings = [
                str(ing.get("name") or "").lower()
                for ing in (recipe.get("ingredients") or [])
                if ing.get("name")
            ]

            recipe["exactMatch"] = any(
                sel in ing for sel in selected_lower for ing in recipe_ings
            )
            recipe["matchScore"] = matched_scores.get(
                recipe_title,
                matched_scores.get(recipe_name, 0),
            )

            # Build a full absolute URL; fall back to a placeholder if no image exists.
            raw_image = recipe_images.get(recipe_title, recipe_images.get(recipe_name, ""))
            if raw_image and raw_image.startswith("http"):
                recipe["image"] = raw_image
            elif raw_image:
                recipe["image"] = f"{FLASK_BASE_URL}/images/{raw_image}"
            else:
                recipe["image"] = PLACEHOLDER_IMAGE

            user_has = []
            additional = []
            for ing in (recipe.get("ingredients") or []):
                ing_name = str(ing.get("name") or "").lower()
                if any(sel in ing_name for sel in selected_lower):
                    user_has.append(ing)
                else:
                    additional.append(ing)

            recipe["userIngredients"] = user_has
            recipe["additionalIngredients"] = additional

    except Exception as e:
        print(f"[metadata mapping] Error: {e}")
        return jsonify({"message": f"Failed during metadata mapping: {e}"}), 500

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