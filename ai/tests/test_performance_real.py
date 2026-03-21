import requests
import time

# API endpoint
url = "http://localhost:5002/recipes"  # make sure your Flask app is running

# Varied payloads — different ingredients each time to avoid prompt caching
payloads = [
    {"selectedIngredients": ["fish", "coconut milk"],       "cuisine": "sri lankan", "meal_type": "dinner",    "allergies": [],         "servings": 2},
    {"selectedIngredients": ["chicken", "tomato"],           "cuisine": "indian",     "meal_type": "lunch",     "allergies": [],         "servings": 2},
    {"selectedIngredients": ["paneer", "spinach"],           "cuisine": "indian",     "meal_type": "dinner",    "allergies": [],         "servings": 1},
    {"selectedIngredients": ["beef", "garlic", "soy sauce"], "cuisine": "korean",     "meal_type": "dinner",    "allergies": [],         "servings": 3},
    {"selectedIngredients": ["tofu", "mushroom"],            "cuisine": "japanese",   "meal_type": "lunch",     "allergies": ["gluten"], "servings": 2},
    {"selectedIngredients": ["shrimp", "lemongrass"],        "cuisine": "thai",       "meal_type": "dinner",    "allergies": [],         "servings": 2},
    {"selectedIngredients": ["eggs", "cheese", "ham"],       "cuisine": "french",     "meal_type": "breakfast", "allergies": [],         "servings": 1},
    {"selectedIngredients": ["lamb", "chickpeas"],           "cuisine": "mediterranean", "meal_type": "dinner", "allergies": [],         "servings": 4},
    {"selectedIngredients": ["pork", "chili", "basil"],      "cuisine": "thai",       "meal_type": "lunch",     "allergies": [],         "servings": 2},
    {"selectedIngredients": ["lentils", "cumin", "onion"],   "cuisine": "indian",     "meal_type": "dinner",    "allergies": ["dairy"],  "servings": 3},
]

response_times = []

print("Starting real AI performance test (varied inputs)...\n")

for i, payload in enumerate(payloads):
    print(f"Test {i+1}: ingredients={payload['selectedIngredients']}, cuisine={payload['cuisine']}")
    start = time.time()
    response = requests.post(url, json=payload)
    end = time.time()

    duration_ms = (end - start) * 1000
    response_times.append(duration_ms)
    print(f"  -> {duration_ms:.2f} ms - Status: {response.status_code}\n")

# Summary statistics
average_time = sum(response_times) / len(response_times)
print("Performance Summary:")
print(f"  Min:     {min(response_times):.2f} ms")
print(f"  Max:     {max(response_times):.2f} ms")
print(f"  Average: {average_time:.2f} ms")