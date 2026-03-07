import os
import json5
import re
from openai import OpenAI
from openai_services.prompt_utils import build_recipe_instruction_prompt
from dotenv import load_dotenv

load_dotenv()
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def get_recipe_instructions(recipes: list, servings: int = 1, allergies: list = []):
    if not recipes:
        return []

    prompt = build_recipe_instruction_prompt(
        recipes,
        allergies=allergies,
        servings=servings
    )

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[
                {"role": "system", "content": "You are a professional Sri Lankan chef AI."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7
        )

        ai_output = response.choices[0].message.content.strip()
        ai_output = re.sub(r"^```json\s*|\s*```$", "", ai_output, flags=re.MULTILINE)

        parsed = json5.loads(ai_output)
        result = parsed.get("recipes", [])

        # warn if GPT silently dropped recipes so it shows in server logs
        if len(result) < len(recipes):
            print(f"Warning: GPT returned {len(result)} of {len(recipes)} recipes. Some were dropped.")

        return result
        
    except Exception as e:
        print(f"OpenAI error or parse error: {e}")
        return []