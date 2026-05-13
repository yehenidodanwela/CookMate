import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from recipes_model.preprocess import preprocess_recipe


def recipe_to_text(recipe: dict) -> str:
    recipe = preprocess_recipe(recipe)
    ingredients = " ".join(recipe["ingredients"])
    cuisine = recipe["cuisine"]
    meal_type = recipe["meal_type"]
    return f"{ingredients} {cuisine} {meal_type}"


def vectorize_recipes(recipes: list):
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectorizer = TfidfVectorizer(stop_words="english")
    vectors = vectorizer.fit_transform(texts)
    return vectors, vectorizer


def transform_recipes(recipes: list, vectorizer):
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectors = vectorizer.transform(texts)
    return vectors


def ingredient_overlap_score(recipe: dict, selected_ingredients: list) -> float:
    """
    Fraction of user-selected ingredients that appear in the recipe.
    Uses substring matching so "chicken" matches "chicken breast" etc.
    """
    if not selected_ingredients:
        return 0.0
    recipe_ings = [i.lower() for i in recipe.get("ingredients", [])]
    selected = [i.lower() for i in selected_ingredients]
    matched = 0
    for sel in selected:
        if any(sel in ing or ing in sel for ing in recipe_ings):
            matched += 1
    return matched / len(selected)


def combined_score(recipe: dict, selected_ingredients: list, tfidf_score: float) -> float:
    """
    85% ingredient overlap + 15% TF-IDF.
    Overlap dominates so exact ingredient matches always rank above
    recipes that just happen to share exotic TF-IDF terms (saffron, za'atar).
    """
    overlap = ingredient_overlap_score(recipe, selected_ingredients)
    return (0.85 * overlap) + (0.15 * tfidf_score)


def filter_allergens(recipes: list, allergies: list) -> list:
    allergies = [a.lower() for a in allergies or []]
    if not allergies:
        return recipes
    safe_recipes = []
    for recipe in recipes:
        recipe_ingredients = [i.lower() for i in recipe.get("ingredients", [])]
        if not any(allergen in ing for allergen in allergies for ing in recipe_ingredients):
            safe_recipes.append(recipe)
        else:
            matched = [ing for allergen in allergies for ing in recipe_ingredients if allergen in ing]
            # FIX: use "title" only — normalized at load time, no more name/title split
            print(f"[allergy filter] Excluded '{recipe['title']}' — contains: {matched}")
    return safe_recipes


def filter_by_selected_ingredients(recipes: list, selected_ingredients: list) -> list:
    selected_lower = [s.lower() for s in selected_ingredients or []]
    filtered = []
    for r in recipes:
        recipe_ings = [i.lower() for i in r.get("ingredients", [])]
        if any(sel in ing for sel in selected_lower for ing in recipe_ings):
            filtered.append(r)
    return filtered


def recommend_from_user_input(user_input: dict, recipes: list, vectorizer, recipe_vectors, top_n=5):
    selected_ingredients = user_input.get("selectedIngredients", [])
    ingredients = " ".join(selected_ingredients)
    cuisine = user_input.get("cuisine", "")
    meal_type = user_input.get("meal_type", "")

    user_text = f"{ingredients} {cuisine} {meal_type}"
    user_vec = vectorizer.transform([user_text])
    tfidf_scores = cosine_similarity(user_vec, recipe_vectors).flatten()

    scores = [
        combined_score(recipes[i], selected_ingredients, tfidf_scores[i])
        for i in range(len(recipes))
    ]

    top_indices = np.argsort(scores)[::-1]

    results = []
    seen_titles = set()
    for i in top_indices:
        recipe = dict(recipes[i])

        # FIX: "title" is guaranteed by load_recipes — no more `name or title`
        title = recipe["title"].strip().lower()

        if title in seen_titles:
            continue
        seen_titles.add(title)

        recipe["matchScore"] = round(float(scores[i]), 2)

        overlap = ingredient_overlap_score(recipe, selected_ingredients)
        print(f"[ranking] '{recipe['title']}' overlap={overlap:.2f} tfidf={tfidf_scores[i]:.2f} combined={scores[i]:.2f}")

        results.append(recipe)
        if len(results) >= top_n:
            break

    return results


def recommend_with_filters(user_input: dict, recipes: list, vectorizer, recipe_vectors,
                           meal_type=None, cuisine=None, diet_tag=None, top_n=5):
    selected_ingredients = user_input.get("selectedIngredients", [])
    if not selected_ingredients:
        return []

    user_meal_type = (meal_type or "").strip().lower()
    user_cuisine = (cuisine or "").strip().lower()
    user_diet_tag = (diet_tag or "").strip().lower()

    # Step 1: strict allergy filter
    safe_recipes = filter_allergens(recipes, user_input.get("allergies", []))
    print(f"[pipeline] After allergy filter: {len(safe_recipes)} recipes remaining")

    # Step 2: strict diet_tag filter
    if user_diet_tag:
        diet_filtered = [
            r for r in safe_recipes
            if user_diet_tag in [t.strip().lower() for t in r.get("diet_tags", [])]
        ]
        safe_recipes = diet_filtered
        print(f"[pipeline] After diet_tag filter: {len(safe_recipes)} recipes remaining")

    if not safe_recipes:
        return []

    # Step 3: meal_type + cuisine — AND first, OR fallback, then ignore
    filtered = [
        r for r in safe_recipes
        if (not user_meal_type or r.get("meal_type", "").strip().lower() == user_meal_type)
        and (not user_cuisine or r.get("cuisine", "").strip().lower() == user_cuisine)
    ]

    if not filtered and (user_meal_type or user_cuisine):
        filtered = [
            r for r in safe_recipes
            if (user_meal_type and r.get("meal_type", "").strip().lower() == user_meal_type)
            or (user_cuisine and r.get("cuisine", "").strip().lower() == user_cuisine)
        ]

    if not filtered:
        filtered = safe_recipes

    # Step 4: ingredient filter
    filtered_by_ingredients = filter_by_selected_ingredients(filtered, selected_ingredients)
    if not filtered_by_ingredients:
        filtered_by_ingredients = filtered

    if not filtered_by_ingredients:
        return []

    print(f"[pipeline] Final pool before ranking: {len(filtered_by_ingredients)} recipes")

    vectors_filtered = transform_recipes(filtered_by_ingredients, vectorizer)
    return recommend_from_user_input(user_input, filtered_by_ingredients, vectorizer, vectors_filtered, top_n=top_n)