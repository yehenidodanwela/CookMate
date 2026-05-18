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


def get_request_value(user_input, *keys, default=None):
    for key in keys:
        if key in user_input:
            return user_input[key]
    return default


# ─────────────────────────────────────────────
# Load and vectorize all recipes on startup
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
    raise


# ─────────────────────────────────────────────
# /health
# ─────────────────────────────────────────────
@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


# ─────────────────────────────────────────────
# /
# ─────────────────────────────────────────────
@app.route("/")
def home():
    return "CookMate AI Backend Running Successfully!"


# ─────────────────────────────────────────────
# /images
# ─────────────────────────────────────────────
@app.route("/images/<path:filename>", methods=["GET"])
def serve_image(filename):
    images_dir = os.path.join(os.path.dirname(__file__), "data", "images")
    return send_from_directory(images_dir, filename)


# ─────────────────────────────────────────────
# /recipes
# ─────────────────────────────────────────────
@app.route("/recipes", methods=["POST"])
def generate_recipes():
    user_input = request.get_json()
    if not user_input:
        return jsonify({"message": "Invalid or missing request body"}), 400

    selected_ingredients = get_request_value(
        user_input,
        "selectedIngredients",
        "selected_ingredients",
        default=[],
    ) or []
    if not selected_ingredients:
        return jsonify({"message": "Ingredients are required"}), 400

    selected_lower = [i.lower() for i in selected_ingredients]
    servings = get_request_value(user_input, "servings", default=1) or 1
    allergies = get_request_value(user_input, "allergies", default=[]) or []
    optional_ingredients = get_request_value(
        user_input,
        "optionalIngredients",
        "optional_ingredients",
        default=[],
    ) or []
    meal_type = get_request_value(
        user_input,
        "meal_type",
        "mealType",
        default="",
    ) or ""
    cuisine = get_request_value(user_input, "cuisine", default="") or ""
    diet_tag = get_request_value(user_input, "diet_tag", "dietTag", default="") or ""

    user_input_for_rec = {
        "selectedIngredients": selected_ingredients,
        "allergies": allergies,
    }

    # ─────────────────────────────────────────
    # Step 1: Get top 6 recommended recipes from dataset
    # ─────────────────────────────────────────
    try:
        recommended_recipes = recommend_with_filters(
            user_input=user_input_for_rec,
            recipes=all_recipes,
            vectorizer=vectorizer,
            recipe_vectors=recipe_vectors,
            meal_type=meal_type,
            cuisine=cuisine,
            diet_tag=diet_tag,
            top_n=6,
        )
    except Exception as e:
        print(f"[recommend_with_filters] Error: {e}")
        return jsonify({"message": "Failed to recommend recipes."}), 500

    print(f"[DEBUG] recommended_recipes count: {len(recommended_recipes)}")
    print(f"[DEBUG] recommended_recipes titles: {[r.get('title') or r.get('name') for r in recommended_recipes]}")

    # No fallback — if nothing found in dataset, tell the user clearly
    if not recommended_recipes:
        return jsonify({
            "exactMatch": False,
            "recipes": [],
            "message": "No matching recipes found in our collection. Try different ingredients."
        }), 200

    # ─────────────────────────────────────────
    # Step 2: Generate step-by-step instructions via OpenAI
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

    print(f"[DEBUG] recipes_with_steps count: {len(recipes_with_steps)}")
    print(f"[DEBUG] recipes_with_steps titles: {[r.get('title') for r in recipes_with_steps]}")

    if not recipes_with_steps:
        return jsonify({
            "exactMatch": False,
            "recipes": [],
            "message": "Found recipes but failed to generate instructions. Please try again."
        }), 200

    # ─────────────────────────────────────────
    # Step 3: Validate
    # ─────────────────────────────────────────
    try:
        valid_result = validate_recipes(recipes_with_steps, user_input)
    except Exception as e:
        print(f"[validate_recipes] Error: {e}")
        return jsonify({"message": "Failed to validate recipes."}), 500

    if not valid_result["valid"]:
        return jsonify({
            "exactMatch": False,
            "recipes": [],
            "message": "No valid recipes found. Please try again."
        }), 200

    recipes_with_steps = valid_result["recipes"]

    # Remove duplicates returned from LLM just in case
    unique_recipes = []
    seen_out_titles = set()
    for recipe in recipes_with_steps:
        # Keep spacing/cases from bypassing deduplication
        t = str(recipe.get("title") or "").strip().lower()
        if t not in seen_out_titles:
            seen_out_titles.add(t)
            unique_recipes.append(recipe)
            
    recipes_with_steps = unique_recipes

    # ─────────────────────────────────────────
    # Step 4: Attach metadata
    # ─────────────────────────────────────────
    try:
        matched_scores = {
            str(r.get("name") or "").lower(): r.get("matchScore", 0)
            for r in recommended_recipes
        }
        matched_scores.update({
            str(r.get("title") or "").lower(): r.get("matchScore", 0)
            for r in recommended_recipes
        })

        recipe_images = {
            str(r.get("name") or "").lower(): r.get("image", "")
            for r in recommended_recipes
        }
        recipe_images.update({
            str(r.get("title") or "").lower(): r.get("image", "")
            for r in recommended_recipes
        })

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

            raw_image = recipe_images.get(recipe_title, recipe_images.get(recipe_name, ""))
            if raw_image and not raw_image.startswith("http"):
                recipe["image"] = f"{FLASK_BASE_URL}/images/{raw_image}"
            else:
                recipe["image"] = raw_image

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