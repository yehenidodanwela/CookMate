from recipes_model.preprocess import preprocess_recipe, normalize_meal


def test_normalize_meal_afternoon_snack():
    """afternoon snack should map to snack via MEAL_MAP"""
    assert normalize_meal("afternoon snack") == "snack"


def test_normalize_meal_known_values():
    """all known meal types should map correctly"""
    assert normalize_meal("breakfast") == "breakfast"
    assert normalize_meal("lunch") == "lunch"
    assert normalize_meal("dinner") == "dinner"
    assert normalize_meal("brunch") == "brunch"
    assert normalize_meal("dessert") == "dessert"
    assert normalize_meal("appetizer") == "appetizer"


def test_normalize_meal_unknown_returns_original():
    """unknown meal type should be returned as-is not dropped"""
    assert normalize_meal("supper") == "supper"


def test_normalize_meal_empty_returns_unknown():
    """empty string should return unknown not crash"""
    assert normalize_meal("") == "unknown"


def test_normalize_meal_none_returns_unknown():
    """None should return unknown not crash"""
    assert normalize_meal(None) == "unknown"


def test_normalize_meal_case_insensitive():
    """input casing should not matter"""
    assert normalize_meal("DINNER") == "dinner"
    assert normalize_meal("Breakfast") == "breakfast"


def test_preprocess_preserves_all_fields():
    """original fields not being normalized should survive preprocess"""
    recipe = {
        "name": "Fish Curry",
        "ingredients": ["Fish", "Coconut Milk"],
        "cuisine": "Sri Lankan",
        "meal_type": "Dinner",
        "diet_tags": ["Gluten-Free"],
        "someExtraField": "should survive",
        "anotherField": 123
    }
    result = preprocess_recipe(recipe)
    assert result["someExtraField"] == "should survive"
    assert result["anotherField"] == 123


def test_preprocess_normalizes_cuisine():
    recipe = {"name": "Fish Curry", "ingredients": [], "cuisine": "Sri Lankan", "meal_type": "dinner", "diet_tags": []}
    result = preprocess_recipe(recipe)
    assert result["cuisine"] == "sri lankan"


def test_preprocess_normalizes_ingredients_to_lowercase():
    recipe = {"name": "Fish Curry", "ingredients": ["Fish", "Coconut Milk", "ONION"], "cuisine": "sri lankan", "meal_type": "dinner", "diet_tags": []}
    result = preprocess_recipe(recipe)
    assert "fish" in result["ingredients"]
    assert "coconut milk" in result["ingredients"]
    assert "onion" in result["ingredients"]