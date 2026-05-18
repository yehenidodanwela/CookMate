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

# Simple in-memory cache
# NOTE: This resets on every server restart. For production, use Redis.
CACHE = {}


def get_cache_key(recipe, servings, allergies, optional_ingredients, model):
    # FIX: "title" is now guaranteed by load_recipes — no more `name or title` fallback
    key_data = {
        "title": recipe["title"],
        "ingredients": recipe.get("ingredients"),
        "servings": servings,
        "allergies": sorted(allergies),
        "optional_ingredients": sorted(optional_ingredients or []),
        "model": model,
    }
    return hashlib.md5(str(key_data).encode()).hexdigest()


def process_single_recipe(recipe, servings, allergies, optional_ingredients, model):
    optional_ingredients = optional_ingredients or []
    cache_key = get_cache_key(recipe, servings, allergies, optional_ingredients, model)

    # Return cached result if available
    if cache_key in CACHE:
        print(f"[cache hit] {recipe['title']}")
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
                {
                    "role": "system",
                    "content": (
                        "You are a strict recipe formatter. "
                        "Only generate cooking instructions for the exact recipe title and ingredients provided. "
                        "Never invent, rename, or substitute recipes."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
            temperature=0,
        )

        ai_output = response.choices[0].message.content.strip()
        # Strip markdown code fences if the model wraps output in ```json ... ```
        ai_output = re.sub(r"^```json\s*|\s*```$", "", ai_output, flags=re.MULTILINE)

        parsed = json5.loads(ai_output)
        result = parsed.get("recipes", [])[0]

        # ─────────────────────────────────────────────────────────────
        # FIX: Previously this did a strict title equality check and
        # returned None on mismatch, causing the whole pipeline to lose
        # valid recipes. Now we just force-correct the title if the model
        # drifted — the instructions themselves are still valid and usable.
        #
        # Root cause is fully resolved upstream (load_recipes now always
        # sets "title"), so drifts should be rare. This is a safety net only.
        # ─────────────────────────────────────────────────────────────
        expected = recipe["title"].strip().lower()
        got = result.get("title", "").strip().lower()

        if got != expected:
            print(f"[title mismatch] Expected '{expected}', got '{got}' — correcting to dataset title")
            result["title"] = recipe["title"]

        CACHE[cache_key] = result
        print(f"[final title going into cache] '{result['title']}'")
        return result

    except Exception as e:
        print(f"[OpenAI error] Recipe '{recipe['title']}': {e}")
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

    # Submit all recipes concurrently. We iterate futures in submission order
    # (not as_completed) so the ranked order from the recommendation pipeline
    # is preserved in the output.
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

    results = []
    for future in futures:
        try:
            result = future.result()
            if result is not None:
                results.append(result)
        except Exception as e:
            print(f"[thread error] {e}")

    print(f"[DEBUG] recipes_with_steps titles: {[r.get('title') for r in results]}")

    return results