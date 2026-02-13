from recipes_model.preprocess import preprocess_recipe
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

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


def compute_similarity(vectors):
    return cosine_similarity(vectors)