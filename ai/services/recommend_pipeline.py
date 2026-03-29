from recipes_model.preprocess import preprocess_recipe
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np


def recipe_to_text(recipe: dict) -> str:
    recipe = preprocess_recipe(recipe)
    ingredients = " ".join(recipe["ingredients"])
    cuisine = recipe["cuisine"]
    meal_type = recipe["meal_type"]
    return f"{ingredients} {cuisine} {meal_type}"


def vectorize_recipes(recipes: list):
    """
    Fit the vectorizer on all recipes once at startup.
    Return vectors and fitted vectorizer.
    """
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectorizer = TfidfVectorizer(stop_words="english")
    vectors = vectorizer.fit_transform(texts)
    return vectors, vectorizer


def transform_recipes(recipes: list, vectorizer):
    """
    Transform recipes using an existing vectorizer (do not fit again).
    """
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectors = vectorizer.transform(texts)
    return vectors


def ingredient_overlap_score(recipe: dict, selected_ingredients: list) -> float:
    """
    Fraction of user-selected ingredients that appear in the recipe.
    e.g. user selects [fish, coconut milk, onion], recipe has [fish, coconut milk] → 0.67
    """
    if not selected_ingredients:
        return 0.0
    recipe_ings = set(i.lower() for i in recipe.get("ingredients", []))
    selected = set(i.lower() for i in selected_ingredients)
    return len(recipe_ings & selected) / len(selected)


def combined_score(recipe: dict, selected_ingredients: list, tfidf_score: float) -> float:
    """
    70% ingredient overlap + 30% TF-IDF cosine similarity.
    Overlap weighted higher because matching the user's actual selections
    matters more than general text similarity.
    """
    overlap = ingredient_overlap_score(recipe, selected_ingredients)
    return (0.7 * overlap) + (0.3 * tfidf_score)


def filter_allergens(recipes: list, allergies: list) -> list:
    allergies = [a.lower() for a in allergies or []]
    safe_recipes = []
    for recipe in recipes:
        recipe_ingredients = [i.lower() for i in recipe.get("ingredients", [])]
        if not any(
            allergen in ing
            for allergen in allergies
            for ing in recipe_ingredients
        ):
            safe_recipes.append(recipe)
    return safe_recipes


def filter_by_selected_ingredients(recipes: list, selected_ingredients: list) -> list:
    selected_lower = [s.lower() for s in selected_ingredients or []]
    filtered = []
    for r in recipes:
        recipe_ings = [i.lower() for i in r.get("ingredients", [])]
        if any(sel in ing for sel in selected_lower for ing in recipe_ings):
            filtered.append(r)
    return filtered


def recommend_from_user_input(user_input: dict,
                              recipes: list,
                              vectorizer,
                              recipe_vectors,
                              top_n=5):
    """
    Ranks recipes using combined overlap + TF-IDF score.
    Attaches matchScore (0.0 to 1.0) to each recipe for frontend use.
    """
    selected_ingredients = user_input.get("selectedIngredients", [])
    ingredients = " ".join(selected_ingredients)
    cuisine = user_input.get("cuisine", "")
    meal_type = user_input.get("meal_type", "")

    user_text = f"{ingredients} {cuisine} {meal_type}"
    user_vec = vectorizer.transform([user_text])
    tfidf_scores = cosine_similarity(user_vec, recipe_vectors).flatten()

    # combined score per recipe: 70% overlap + 30% tfidf
    scores = [
        combined_score(recipes[i], selected_ingredients, tfidf_scores[i])
        for i in range(len(recipes))
    ]

    top_indices = np.argsort(scores)[::-1]

    results = []
    seen_titles = set()
    for i in top_indices:
        recipe = dict(recipes[i])
        title = recipe.get("title", "").strip().lower()
        
        # Prevent recommending the exact same recipe multiple times
        if title in seen_titles:
            continue
        seen_titles.add(title)
        
        recipe["matchScore"] = round(float(scores[i]), 2)
        results.append(recipe)
        
        if len(results) >= top_n:
            break

    return results


def recommend_with_filters(user_input: dict,
                           recipes: list,
                           vectorizer,
                           recipe_vectors,
                           meal_type=None,
                           cuisine=None,
                           diet_tag=None,
                           top_n=5):
    """
    Full recommendation pipeline:
    1. Filter out allergens (STRICT)
    2. Filter by diet_tag (STRICT)
    3. Filter by meal_type and cuisine (Try AND, fallback to OR, then ignore)
    4. Filter by selected ingredients
    5. Rank using combined overlap + TF-IDF score
    """
    selected_ingredients = user_input.get("selectedIngredients", [])
    if not selected_ingredients:
        return []

    user_meal_type = (meal_type or "").strip().lower()
    user_cuisine = (cuisine or "").strip().lower()
    user_diet_tag = (diet_tag or "").strip().lower()

    # Always strictly filter out allergens
    safe_recipes = filter_allergens(recipes, user_input.get("allergies", []))

    # Always strictly filter by diet_tag (e.g., gluten-free, vegan)
    if user_diet_tag:
        diet_filtered = []
        for r in safe_recipes:
            r_diet_tags = [t.strip().lower() for t in r.get("diet_tags", [])]
            if user_diet_tag in r_diet_tags:
                diet_filtered.append(r)
        safe_recipes = diet_filtered

    if not safe_recipes:
        return []

    filtered = []
    # Try strict AND match for meal_type and cuisine
    for r in safe_recipes:
        r_meal = r.get("meal_type", "").strip().lower()
        r_cuisine = r.get("cuisine", "").strip().lower()

        if (not user_meal_type or r_meal == user_meal_type) and \
           (not user_cuisine or r_cuisine == user_cuisine):
            filtered.append(r)

    # If strict AND gives nothing, fallback to relaxed OR match for meal/cuisine
    if not filtered and (user_meal_type or user_cuisine):
        for r in safe_recipes:
            r_meal = r.get("meal_type", "").strip().lower()
            r_cuisine = r.get("cuisine", "").strip().lower()

            if (user_meal_type and r_meal == user_meal_type) or \
               (user_cuisine and r_cuisine == user_cuisine):
                filtered.append(r)

    # If still empty, drop the meal/cuisine filters and just use all safe recipes 
    # (that already passed the strict diet & allergy checks)
    if not filtered:
        filtered = safe_recipes

    # Filter out anything that doesn't at least match some ingredients
    filtered_by_ingredients = filter_by_selected_ingredients(filtered, selected_ingredients)

    # If ingredient filter removes everything else but we had safe recipes, fallback to those
    if not filtered_by_ingredients:
        filtered_by_ingredients = filtered

    if not filtered_by_ingredients:
        return []

    vectors_filtered = transform_recipes(filtered_by_ingredients, vectorizer)
    return recommend_from_user_input(
        user_input, filtered_by_ingredients, vectorizer, vectors_filtered, top_n=top_n
    )