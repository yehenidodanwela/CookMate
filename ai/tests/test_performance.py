# import time
# import pytest
# from unittest.mock import patch
# from app import app

# @pytest.fixture
# def client():
#     app.config["TESTING"] = True
#     with app.test_client() as client:
#         yield client

# def fast_mocked_recipes(*args, **kwargs):
#     """Return a simple recipe instantly"""
#     return [
#         {
#             "title": "Fish Curry",
#             "ingredients": [
#                 {"name": "fish"},
#                 {"name": "coconut milk"}
#             ],
#             "nutrition": {"calories": 300}
#         }
#     ]

# def test_performance_api(client):
#     """
#     Performance test for /recipes endpoint with mocked recipe generation.
#     Ensures response times are fast without calling the real AI function.
#     """
#     # Patch the function in the app's namespace dynamically
#     import app
#     app.get_recipe_instructions = fast_mocked_recipes

#     payload = {
#         "selectedIngredients": ["fish", "coconut milk"],
#         "cuisine": "sri lankan",
#         "meal_type": "dinner",
#         "allergies": [],
#         "servings": 2
#     }

#     num_tests = 10
#     response_times = []

#     for i in range(num_tests):
#         start = time.time()
#         response = client.post("/recipes", json=payload)
#         end = time.time()
#         duration_ms = (end - start) * 1000
#         response_times.append(duration_ms)
#         print(f"Test {i+1}: {duration_ms:.2f} ms - Status: {response.status_code}")

#     print(f"\nMin: {min(response_times):.2f} ms")
#     print(f"Max: {max(response_times):.2f} ms")
#     print(f"Average: {sum(response_times)/len(response_times):.2f} ms")

#     # Ensure all responses are OK
#     assert all(response.status_code == 200 for _ in range(num_tests))


# tests/test_performance_real.py
import requests
import time

# API endpoint (adjust port if needed)
url = "http://localhost:5002/recipes"  # make sure your Flask app is running

# Sample request payload
payload = {
    "selectedIngredients": ["fish", "coconut milk"],
    "cuisine": "sri lankan",
    "meal_type": "dinner",
    "allergies": [],
    "servings": 2
}

# Number of times to test
num_tests = 10
response_times = []

print("Starting real AI performance test...\n")

for i in range(num_tests):
    start = time.time()  # start timer
    response = requests.post(url, json=payload)
    end = time.time()  # end timer

    duration_ms = (end - start) * 1000  # convert seconds to milliseconds
    response_times.append(duration_ms)
    print(f"Test {i+1}: {duration_ms:.2f} ms - Status: {response.status_code}")

# Summary statistics
average_time = sum(response_times) / len(response_times)
print("\nPerformance Summary:")
print(f"Min: {min(response_times):.2f} ms")
print(f"Max: {max(response_times):.2f} ms")
print(f"Average: {average_time:.2f} ms")