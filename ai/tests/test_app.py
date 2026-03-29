import pytest
from app import app
from unittest.mock import patch


@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client


def test_missing_body_returns_400(client):
    """request with no body should return 400 not crash with 500"""
    response = client.post("/recipes", content_type="application/json")
    assert response.status_code == 400


def test_empty_ingredients_returns_400(client):
    """empty selectedIngredients should return 400"""
    response = client.post(
        "/recipes",
        json={"selectedIngredients": []},
        content_type="application/json"
    )
    assert response.status_code == 400
    assert b"Ingredients are required" in response.data


def test_missing_ingredients_key_returns_400(client):
    """request with no selectedIngredients key should return 400"""
    response = client.post(
        "/recipes",
        json={"cuisine": "sri lankan"},
        content_type="application/json"
    )
    assert response.status_code == 400


@patch("app.get_recipe_instructions")
def test_valid_request_returns_200(mock_instructions, client):
    """valid request should return 200 with recipes key"""

    mock_instructions.return_value = [
        {
            "title": "Fish Curry",
            "ingredients": [
                {"name": "fish"},
                {"name": "coconut milk"}
            ],
            "nutrition": {"calories": 300}
        }
    ]

    response = client.post("/recipes", json={
        "selectedIngredients": ["fish", "coconut milk"],
        "cuisine": "sri lankan",
        "meal_type": "dinner",
        "allergies": [],
        "servings": 2
    })

    assert response.status_code == 200
    data = response.get_json()
    assert "recipes" in data
    assert "exactMatch" in data


@patch("app.get_recipe_instructions")
def test_response_has_match_score(mock_instructions, client):
    """each recipe in response should have matchScore"""

    mock_instructions.return_value = [
        {
            "title": "Fish Curry",
            "ingredients": [
                {"name": "fish"},
                {"name": "coconut milk"}
            ],
            "nutrition": {"calories": 300}
        }
    ]

    response = client.post("/recipes", json={
        "selectedIngredients": ["fish", "coconut milk"],
        "cuisine": "sri lankan",
        "meal_type": "dinner",
        "allergies": [],
        "servings": 2
    })

    data = response.get_json()

    if data["recipes"]:
        for recipe in data["recipes"]:
            assert "matchScore" in recipe


@patch("app.get_recipe_instructions")
def test_response_has_ingredient_split(mock_instructions, client):
    """each recipe should have userIngredients and additionalIngredients"""

    mock_instructions.return_value = [
        {
            "title": "Fish Curry",
            "ingredients": [
                {"name": "fish"},
                {"name": "coconut milk"},
                {"name": "salt"}
            ],
            "nutrition": {"calories": 300}
        }
    ]

    response = client.post("/recipes", json={
        "selectedIngredients": ["fish", "coconut milk"],
        "cuisine": "sri lankan",
        "meal_type": "dinner",
        "allergies": [],
        "servings": 2
    })

    data = response.get_json()

    if data["recipes"]:
        for recipe in data["recipes"]:
            assert "userIngredients" in recipe
            assert "additionalIngredients" in recipe


@patch("app.get_recipe_instructions")
def test_response_has_nutrition(mock_instructions, client):
    """each recipe should have nutrition block"""

    mock_instructions.return_value = [
        {
            "title": "Fish Curry",
            "ingredients": [
                {"name": "fish"},
                {"name": "coconut milk"}
            ],
            "nutrition": {"calories": 300}
        }
    ]

    response = client.post("/recipes", json={
        "selectedIngredients": ["fish", "coconut milk"],
        "cuisine": "sri lankan",
        "meal_type": "dinner",
        "allergies": [],
        "servings": 2
    })

    data = response.get_json()

    if data["recipes"]:
        for recipe in data["recipes"]:
            assert "nutrition" in recipe
            assert "calories" in recipe["nutrition"]


@patch("app.get_recipe_instructions")
def test_no_recipes_found_returns_200_with_empty(mock_instructions, client):
    """request with ingredients that match nothing should return 200 with empty list"""

    mock_instructions.return_value = []

    response = client.post("/recipes", json={
        "selectedIngredients": ["zzz_nonexistent_ingredient_xyz"],
        "allergies": [],
        "servings": 1
    })

    assert response.status_code == 200
    data = response.get_json()
    assert data["recipes"] == []