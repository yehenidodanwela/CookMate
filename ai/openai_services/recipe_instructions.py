import os
import re
import json5
import hashlib
from concurrent.futures import ThreadPoolExecutor
from openai import OpenAI
from dotenv import load_dotenv
from openai_services.prompt_utils import build_recipe_instruction_prompt

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Simple in-memory cache.
# NOTE: Resets on every server restart and is NOT shared across Gunicorn workers.
# For production, replace with Redis.
CACHE = {}


def get_cache_key(recipe, servings, allergies):
    key_data = {
        "title": recipe.get("title"),
        "ingredients": recipe.get("ingredients"),
        "servings": servings,
        "allergies": sorted(allergies),  # sort so order doesn't affect key
    }
    return hashlib.md5(str(key_data).encode()).hexdigest()


def process_single_recipe(recipe, servings, allergies, optional_ingredients, model):
    cache_key = get_cache_key(recipe, servings, allergies)

    if cache_key in CACHE:
        print(f"[cache hit] {recipe.get('title')}")
        return CACHE[cache_key]

    prompt = build_recipe_instruction_prompt(
        [recipe],
        allergies=allergies,
        optional_ingredients=optional_ingredients,
        servings=servings,
    )

    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a professional Sri Lankan chef AI."},
                {"role": "user", "content": prompt},
            ],
            temperature=0,
        )

        ai_output = response.choices[0].message.content.strip()
        # Strip markdown code fences if the model wraps output in ```json ... ```
        ai_output = re.sub(r"^```json\s*|\s*```$", "", ai_output, flags=re.MULTILINE)

        parsed = json5.loads(ai_output)
        result = parsed.get("recipes", [])[0]

        CACHE[cache_key] = result
        return result

    except Exception as e:
        print(f"[OpenAI error] Recipe '{recipe.get('title')}': {e}")
        return None


def get_recipe_instructions(
    recipes,
    servings=1,
    allergies=None,
    optional_ingredients=None,
    model="gpt-4o-mini",
    max_workers=4,
):
    if not recipes:
        return []

    allergies = allergies or []
    optional_ingredients = optional_ingredients or []

    # Submit all futures inside the executor block, then collect results in
    # submission order (preserving the ranked order from the recommendation
    # pipeline). as_completed() is intentionally avoided — it returns futures
    # in completion order, which would scramble the ranking.
    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = [
            executor.submit(
                process_single_recipe,
                recipe,
                servings,
                allergies,
                optional_ingredients,
                model,
            )
            for recipe in recipes
        ]

        # Collect results inside the `with` block so the executor is still
        # alive when .result() is called. executor.shutdown(wait=True) runs
        # at __exit__, guaranteeing all futures are done before we iterate.
        results = []
        for future in futures:
            try:
                result = future.result()
                if result is not None:
                    results.append(result)
            except Exception as e:
                print(f"[thread error] {e}")

    return results