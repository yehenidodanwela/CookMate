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

def vectorize_recipes(recipes:list):
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectorizer = TfidfVectorizer(stop_words="english")
    vectors = vectorizer.fit_transform(texts)

    return vectors, vectorizer



def recommend_from_user_input(user_input: dict,
                              recipes: list,
                              vectorizer,
                              recipe_vectors,
                              top_n=5):

    # 1️⃣ Convert user input to text
    ingredients = " ".join(user_input["ingredients"])
    cuisine = user_input["cuisine"]
    meal_type = user_input["meal_type"]

    user_text = f"{ingredients} {cuisine} {meal_type}"

    # 2️⃣ Vectorize user input
    user_vec = vectorizer.transform([user_text])

    # 3️⃣ Compute similarity scores
    scores = cosine_similarity(user_vec, recipe_vectors).flatten()

    # 4️⃣ Rank recipes
    top_indices = np.argsort(scores)[::-1][:top_n]

    # 5️⃣ Return results
    return [recipes[i] for i in top_indices]
