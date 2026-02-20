import os
import json
from openai import OpenAI
from open_aiservices.prompt_utils import build_recipe_instruction_prompt

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

def get_recipe_instructions(recipes: list):
    """
    Sends ML-generated recipes to OpenAI
    and returns recipes with structured cooking steps.
    """
    if not recipes:
        return []

    prompt = build_recipe_instruction_prompt(recipes)

    try:
        response = client.chat.completions.create(
            model="gpt-4.1-mini",
            messages=[
                {
                    "role": "system",
                    "content": "You are a professional Sri Lankan chef AI."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.7
        )

        ai_output = response.choices[0].message.content.strip()

        parsed = json.loads(ai_output)

        return parsed.get("recipes", [])

    except json.JSONDecodeError:
        print("Invalid JSON returned from OpenAI.")
        return []

    except Exception as e:
        print(f"OpenAI error: {e}")
        return []