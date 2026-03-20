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