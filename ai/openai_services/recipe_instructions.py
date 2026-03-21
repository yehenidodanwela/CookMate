import os
import re
import json5
import hashlib
from concurrent.futures import ThreadPoolExecutor, as_completed
from openai import OpenAI
from dotenv import load_dotenv
from openai_services.prompt_utils import build_recipe_instruction_prompt

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# 🔥 Simple in-memory cache
CACHE = {}

def get_cache_key(recipe, servings, allergies):
    key_data = {
        "title": recipe.get("title"),
        "ingredients": recipe.get("ingredients"),
        "servings": servings,
        "allergies": allergies
    }
    return hashlib.md5(str(key_data).encode()).hexdigest()

def process_single_recipe(recipe, servings, allergies, optional_ingredients, model):
    cache_key = get_cache_key(recipe, servings, allergies)

    # ⚡ Return cached result if exists
    if cache_key in CACHE:
        return CACHE[cache_key]

    prompt = build_recipe_instruction_prompt(
        [recipe],
        allergies=allergies,
        optional_ingredients=optional_ingredients,
        servings=servings
    )

    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a professional Sri Lankan chef AI."},
                {"role": "user", "content": prompt}
            ],
            temperature=0
        )

        ai_output = response.choices[0].message.content.strip()
        ai_output = re.sub(r"^```json\s*|\s*```$", "", ai_output, flags=re.MULTILINE)

        parsed = json5.loads(ai_output)
        result = parsed.get("recipes", [])[0]

        # 💾 Store in cache
        CACHE[cache_key] = result

        return result

    except Exception as e:
        print(f"OpenAI error: {e}")
        return None

def get_recipe_instructions(
    recipes,
    servings=1,
    allergies=None,
    optional_ingredients=None,
    model="gpt-4o-mini",
    max_workers=4   # 🔥 parallel workers
):
    if not recipes:
        return []

    allergies = allergies or []
    optional_ingredients = optional_ingredients or []

    results = []

    # ⚡ PARALLEL EXECUTION
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = [
            executor.submit(
                process_single_recipe,
                recipe,
                servings,
                allergies,
                optional_ingredients,
                model
            )
            for recipe in recipes
        ]

        for future in as_completed(futures):
            result = future.result()
            if result:
                results.append(result)

    return results