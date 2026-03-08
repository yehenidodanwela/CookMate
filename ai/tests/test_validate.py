from openai_services.validate_recipes import validate_recipes


def make_valid_recipe():
    """helper that returns a fully valid recipe dict"""
    return {
        "title": "Fish Curry",
        "shortDescription": "A classic Sri Lankan fish curry",
        "cookTimeMinutes": 30,
        "dietTags": ["gluten-free"],
        "ingredients": [{"name": "fish", "quantity": "200g"}],
        "nutrition": {
            "calories": 250,
            "protein": "20g",
            "carbs": "10g",
            "fat": "5g",
            "fiber": "2g"
        },
        "steps": [
            {
                "stepNumber": 1,
                "instruction": "Cook fish in pan",
                "durationSeconds": 300,
                "expectedTemp": None
            }
        ]
    }


def test_valid_recipe_passes():
    """fully valid recipe should pass"""
    result = validate_recipes([make_valid_recipe()], {})
    assert result["valid"] == True


def test_empty_list_fails():
    """empty list should fail with correct reason"""
    result = validate_recipes([], {})
    assert result["valid"] == False
    assert result["reason"] == "No recipes returned"


def test_not_a_list_fails():
    """non-list input should fail"""
    result = validate_recipes("not a list", {})
    assert result["valid"] == False


def test_missing_title_fails():
    """missing title should fail schema check"""
    recipe = make_valid_recipe()
    del recipe["title"]
    result = validate_recipes([recipe], {})
    assert result["valid"] == False
    assert "invalid schema" in result["reason"]


def test_missing_short_description_fails():
    """missing shortDescription should fail schema check"""
    recipe = make_valid_recipe()
    del recipe["shortDescription"]
    result = validate_recipes([recipe], {})
    assert result["valid"] == False


def test_missing_nutrition_fails():
    """missing nutrition block should fail"""
    recipe = make_valid_recipe()
    del recipe["nutrition"]
    result = validate_recipes([recipe], {})
    assert result["valid"] == False
    assert "nutrition" in result["reason"]


def test_invalid_calories_fails():
    """non-numeric calories should fail"""
    recipe = make_valid_recipe()
    recipe["nutrition"]["calories"] = "lots"
    result = validate_recipes([recipe], {})
    assert result["valid"] == False
    assert "calories" in result["reason"]


def test_allergen_in_ingredients_fails():
    """recipe containing allergen should fail"""
    recipe = make_valid_recipe()
    recipe["ingredients"] = [{"name": "peanut butter", "quantity": "1 tbsp"}]
    result = validate_recipes([recipe], {"allergies": ["peanut"]})
    assert result["valid"] == False
    assert "allergen" in result["reason"]


def test_allergen_check_substring():
    """allergen check should use substring not exact match"""
    recipe = make_valid_recipe()
    recipe["ingredients"] = [{"name": "peanut oil", "quantity": "1 tbsp"}]
    result = validate_recipes([recipe], {"allergies": ["peanut"]})
    assert result["valid"] == False


def test_no_allergies_passes():
    """recipe with no allergy list should pass allergen check"""
    result = validate_recipes([make_valid_recipe()], {})
    assert result["valid"] == True


def test_invalid_step_number_type_fails():
    """step with non-int stepNumber should fail"""
    recipe = make_valid_recipe()
    recipe["steps"] = [
        {"stepNumber": "one", "instruction": "Cook", "durationSeconds": 300, "expectedTemp": None}
    ]
    result = validate_recipes([recipe], {})
    assert result["valid"] == False


def test_invalid_duration_type_fails():
    """step with non-numeric durationSeconds should fail"""
    recipe = make_valid_recipe()
    recipe["steps"] = [
        {"stepNumber": 1, "instruction": "Cook", "durationSeconds": "long", "expectedTemp": None}
    ]
    result = validate_recipes([recipe], {})
    assert result["valid"] == False


def test_expected_temp_none_passes():
    """expectedTemp of None should pass — not all steps have a temp"""
    recipe = make_valid_recipe()
    recipe["steps"] = [
        {"stepNumber": 1, "instruction": "Cook", "durationSeconds": 300, "expectedTemp": None}
    ]
    result = validate_recipes([recipe], {})
    assert result["valid"] == True


def test_expected_temp_numeric_passes():
    """expectedTemp as a number should pass"""
    recipe = make_valid_recipe()
    recipe["steps"] = [
        {"stepNumber": 1, "instruction": "Boil", "durationSeconds": 300, "expectedTemp": 100}
    ]
    result = validate_recipes([recipe], {})
    assert result["valid"] == True


def test_expected_temp_string_fails():
    """expectedTemp as a string should fail"""
    recipe = make_valid_recipe()
    recipe["steps"] = [
        {"stepNumber": 1, "instruction": "Boil", "durationSeconds": 300, "expectedTemp": "hot"}
    ]
    result = validate_recipes([recipe], {})
    assert result["valid"] == False