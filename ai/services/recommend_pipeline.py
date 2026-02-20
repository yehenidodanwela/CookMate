from recipes_model.preprocess import preprocess_recipe
from recipes_model.filters import filter_recipes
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
    Fit the vectorizer on all recipes once. 
    Return vectors and fitted vectorizer.
    """
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectorizer = TfidfVectorizer(stop_words="english")
    vectors = vectorizer.fit_transform(texts)
    return vectors, vectorizer


def transform_recipes(recipes: list, vectorizer):
    """
    Transform recipes using an existing vectorizer (do not fit again)
    """
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectors = vectorizer.transform(texts)
    return vectors


def recommend_from_user_input(user_input: dict,
                              recipes: list,
                              vectorizer,
                              recipe_vectors,
                              top_n=5):
    # 1️⃣ Convert user input to text
    ingredients = " ".join(user_input.get("ingredients", []))
    cuisine = user_input.get("cuisine", "")
    meal_type = user_input.get("meal_type", "")

    user_text = f"{ingredients} {cuisine} {meal_type}"

    # 2️⃣ Vectorize user input using the same vectorizer
    user_vec = vectorizer.transform([user_text])

    # 3️⃣ Compute similarity scores
    scores = cosine_similarity(user_vec, recipe_vectors).flatten()

    # 4️⃣ Rank recipes
    top_indices = np.argsort(scores)[::-1][:top_n]

    # 5️⃣ Return results
    return [recipes[i] for i in top_indices]


def recommend_with_filters(user_input: dict,
                           recipes: list,
                           vectorizer,
                           recipe_vectors,
                           meal_type=None,
                           cuisine=None,
                           diet_tag=None,
                           top_n=5):
    """
    Filters recipes and recommends top matches based on user input
    """
    # Normalize user input
    user_meal_type = (meal_type or "").strip().lower()
    user_cuisine = (cuisine or "").strip().lower()
    user_diet_tag = (diet_tag or "").strip().lower()

    # Filter recipes
    filtered = []
    for r in recipes:
        r_meal = r.get("meal_type", "").strip().lower()
        r_cuisine = r.get("cuisine", "").strip().lower()
        r_diet_tags = [t.strip().lower() for t in r.get("diet_tags", [])]

        if (not user_meal_type or r_meal == user_meal_type) and \
           (not user_cuisine or r_cuisine == user_cuisine) and \
           (not user_diet_tag or user_diet_tag in r_diet_tags):
            filtered.append(r)

    # Fallback if filters remove everything
    if not filtered:
        filtered = recipes

    # Transform filtered recipes using the original vectorizer (do not fit again!)
    vectors_filtered = transform_recipes(filtered, vectorizer)

    # Recommend based on user input
    return recommend_from_user_input(user_input, filtered, vectorizer, vectors_filtered, top_n=top_n)