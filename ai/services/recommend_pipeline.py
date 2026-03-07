from recipes_model.preprocess import preprocess_recipe
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

def recipe_to_text(recipe: dict) -> str:
    recipe = preprocess_recipe(recipe)
    ingredients = " ".join(recipe["ingredients"])
    cuisine = recipe["cuisine"]
    meal_type = recipe["meal_type"]
    return f"{ingredients} {cuisine} {meal_type}"  #takes all ingredinets,cuisine etc and writes like that  (chicken garlic Italian dinner)"


def vectorize_recipes(recipes: list):  #where u train the model,learns the vocab and calculated IDF (log(totalr​ecipes/recipesw​ithw​ord) 
    """
    Fit the vectorizer on all recipes once. 
    Return vectors and fitted vectorizer.
    """
    texts = [recipe_to_text(recipe) for recipe in recipes]  #this is where the model  from the database
    vectorizer = TfidfVectorizer(stop_words="english")  #removes the common words like "and", "the" etc which do not add much meaning to the text and can introduce noise in the similarity calculations.
    vectors = vectorizer.fit_transform(texts)   #
    return vectors, vectorizer  #A numeric representation of word importance for that recipe across the entire dataset vocabulary ([0, 0.6, 0.4, 0]).


def transform_recipes(recipes: list, vectorizer):  #eg new recipes not in the databse eg userinput convert into vectors
    """
    Transform recipes using an existing vectorizer (do not fit again)
    """
    texts = [recipe_to_text(recipe) for recipe in recipes]
    vectors = vectorizer.transform(texts)  #
    return vectors


def recommend_from_user_input(user_input: dict,
                              recipes: list,
                              vectorizer,
                              recipe_vectors,
                              top_n=5):
    ingredients = " ".join(user_input.get("selectedIngredients", []))
    cuisine = user_input.get("cuisine", "")
    meal_type = user_input.get("meal_type", "")

    user_text = f"{ingredients} {cuisine} {meal_type}"
    user_vec = vectorizer.transform([user_text])
    scores = cosine_similarity(user_vec, recipe_vectors).flatten()
    top_indices = np.argsort(scores)[::-1][:top_n]
    return [recipes[i] for i in top_indices]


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
    1. Filter by meal_type, cuisine, diet_tag
    2. Filter out allergens
    3. Filter by selected ingredients
    4. Rank using TF-IDF similarity
    """
    selected_ingredients = user_input.get("selectedIngredients", [])
    if not selected_ingredients:
        return []  # no ingredients → return no recipes

    user_meal_type = (meal_type or "").strip().lower()
    user_cuisine = (cuisine or "").strip().lower()
    user_diet_tag = (diet_tag or "").strip().lower()

    # Step 1: Filter by meal_type, cuisine, diet_tag
    filtered = []
    for r in recipes:
        r_meal = r.get("meal_type", "").strip().lower()
        r_cuisine = r.get("cuisine", "").strip().lower()
        r_diet_tags = [t.strip().lower() for t in r.get("diet_tags", [])]

        if (not user_meal_type or r_meal == user_meal_type) and \
           (not user_cuisine or r_cuisine == user_cuisine) and \
           (not user_diet_tag or user_diet_tag in r_diet_tags):
            filtered.append(r)

    # Step 2: Filter allergens
    filtered = filter_allergens(filtered, user_input.get("allergies", []))

    # Step 3: Filter by selected ingredients
    filtered_by_ingredients = filter_by_selected_ingredients(filtered, selected_ingredients)

    # If no recipes match ingredients and no strict cuisine/meal_type, return []
    if not filtered_by_ingredients and not user_cuisine and not user_meal_type:
        return []

    # fallback to filtered (cuisine/meal_type) if available
    if not filtered_by_ingredients:
        filtered_by_ingredients = filtered

    if not filtered_by_ingredients:
        return []

    # Step 4: Transform and rank using TF-IDF
    vectors_filtered = transform_recipes(filtered_by_ingredients, vectorizer)
    return recommend_from_user_input(user_input, filtered_by_ingredients, vectorizer, vectors_filtered, top_n=top_n)