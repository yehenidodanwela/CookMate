from services.recommend_pipeline import (
    ingredient_overlap_score,
    combined_score,
    filter_allergens,
    filter_by_selected_ingredients
)


def test_overlap_score_full_match():
    """all selected ingredients in recipe should return 1.0"""
    recipe = {"ingredients": ["fish", "coconut milk", "onion"]}
    selected = ["fish", "coconut milk", "onion"]
    assert ingredient_overlap_score(recipe, selected) == 1.0


def test_overlap_score_partial_match():
    """2 out of 3 selected ingredients matching should return 0.67"""
    recipe = {"ingredients": ["fish", "coconut milk", "onion"]}
    selected = ["fish", "coconut milk", "garlic"]
    assert round(ingredient_overlap_score(recipe, selected), 2) == 0.67


def test_overlap_score_no_match():
    """no matching ingredients should return 0.0"""
    recipe = {"ingredients": ["tofu", "soy sauce"]}
    selected = ["fish", "coconut milk"]
    assert ingredient_overlap_score(recipe, selected) == 0.0


def test_overlap_score_empty_selected():
    """empty selected ingredients should return 0.0 not crash"""
    recipe = {"ingredients": ["fish"]}
    assert ingredient_overlap_score(recipe, []) == 0.0


def test_overlap_score_empty_recipe_ingredients():
    """recipe with no ingredients should return 0.0"""
    recipe = {"ingredients": []}
    assert ingredient_overlap_score(recipe, ["fish"]) == 0.0


def test_combined_score_weighting():
    """70% overlap + 30% tfidf should be applied correctly"""
    recipe = {"ingredients": ["fish", "coconut milk"]}
    selected = ["fish", "coconut milk"]
    # overlap = 1.0, tfidf = 0.5 → 0.7*1.0 + 0.3*0.5 = 0.85
    assert combined_score(recipe, selected, 0.5) == 0.85


def test_combined_score_zero_overlap():
    """zero overlap with some tfidf should still return partial score"""
    recipe = {"ingredients": ["tofu"]}
    selected = ["fish"]
    # overlap = 0.0, tfidf = 0.6 → 0.7*0.0 + 0.3*0.6 = 0.18
    assert combined_score(recipe, selected, 0.6) == 0.18


def test_combined_score_full_match():
    """full overlap and full tfidf should return 1.0"""
    recipe = {"ingredients": ["fish"]}
    selected = ["fish"]
    assert combined_score(recipe, selected, 1.0) == 1.0


def test_filter_allergens_substring_match():
    """peanut allergy should block peanut butter ingredient"""
    recipes = [
        {"name": "Peanut Soup", "ingredients": ["peanut butter", "coconut milk"]},
        {"name": "Fish Curry", "ingredients": ["fish", "coconut milk"]},
    ]
    result = filter_allergens(recipes, ["peanut"])
    assert len(result) == 1
    assert result[0]["name"] == "Fish Curry"


def test_filter_allergens_exact_name_blocked():
    """exact allergen name should also be blocked"""
    recipes = [
        {"name": "Shrimp Curry", "ingredients": ["shrimp", "coconut milk"]},
    ]
    result = filter_allergens(recipes, ["shrimp"])
    assert len(result) == 0


def test_filter_allergens_no_allergies():
    """empty allergy list should return all recipes"""
    recipes = [
        {"name": "Fish Curry", "ingredients": ["fish"]},
        {"name": "Tofu Fry", "ingredients": ["tofu"]},
    ]
    result = filter_allergens(recipes, [])
    assert len(result) == 2


def test_filter_allergens_case_insensitive():
    """allergy check should be case insensitive"""
    recipes = [
        {"name": "Shrimp Curry", "ingredients": ["Shrimp", "Coconut Milk"]},
    ]
    result = filter_allergens(recipes, ["shrimp"])
    assert len(result) == 0


def test_filter_by_selected_ingredients_match():
    """recipe with matching ingredient should be returned"""
    recipes = [
        {"name": "Fish Curry", "ingredients": ["fish", "coconut milk"]},
        {"name": "Tofu Stir Fry", "ingredients": ["tofu", "soy sauce"]},
    ]
    result = filter_by_selected_ingredients(recipes, ["fish"])
    assert len(result) == 1
    assert result[0]["name"] == "Fish Curry"


def test_filter_by_selected_ingredients_no_match():
    """no matching recipes should return empty list"""
    recipes = [
        {"name": "Tofu Fry", "ingredients": ["tofu", "soy sauce"]},
    ]
    result = filter_by_selected_ingredients(recipes, ["fish"])
    assert len(result) == 0


def test_filter_by_selected_ingredients_empty_selected():
    """empty selected ingredients should return empty list"""
    recipes = [
        {"name": "Fish Curry", "ingredients": ["fish"]},
    ]
    result = filter_by_selected_ingredients(recipes, [])
    assert len(result) == 0


def test_filter_by_selected_ingredients_substring():
    """partial ingredient name should still match"""
    recipes = [
        {"name": "Coconut Curry", "ingredients": ["coconut milk", "fish"]},
    ]
    result = filter_by_selected_ingredients(recipes, ["coconut"])
    assert len(result) == 1