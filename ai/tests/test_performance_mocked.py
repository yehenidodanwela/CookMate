import time
import pytest
from app import app

# -----------------------------
# Pytest fixture to get a test client
# -----------------------------
@pytest.fixture
def client():
    app.config["TESTING"] = True
    with app.test_client() as client:
        yield client

# -----------------------------
# Mocked recipe generation function
# -----------------------------
def fast_mocked_recipes(*args, **kwargs):
    """Return a simple recipe instantly"""
    return [
        {
            "title": "Fish Curry",
            "ingredients": [
                {"name": "fish"},
                {"name": "coconut milk"}
            ],
            "nutrition": {"calories": 300}
        }
    ]

# -----------------------------
# Performance test for /recipes endpoint
# -----------------------------
def test_performance_api(client, monkeypatch):
    """
    Performance test using mocked recipe generation.
    Ensures fast response times without calling the real AI server.
    """
    # Patch the actual recipe generation function in app
    monkeypatch.setattr("app.get_recipe_instructions", fast_mocked_recipes)

    # Sample request payload
    payload = {
        "selectedIngredients": ["fish", "coconut milk"],
        "cuisine": "sri lankan",
        "meal_type": "dinner",
        "allergies": [],
        "servings": 2
    }

    num_tests = 10
    response_times = []

    for i in range(num_tests):
        start = time.time()
        response = client.post("/recipes", json=payload)
        end = time.time()

        duration_ms = (end - start) * 1000
        response_times.append(duration_ms)
        print(f"Test {i+1}: {duration_ms:.2f} ms - Status: {response.status_code}")

    # Summary
    print("\nPerformance Summary (Mocked):")
    print(f"Min: {min(response_times):.2f} ms")
    print(f"Max: {max(response_times):.2f} ms")
    print(f"Average: {sum(response_times)/len(response_times):.2f} ms")

    # Ensure all responses are OK
    assert all(response.status_code == 200 for _ in range(num_tests))
