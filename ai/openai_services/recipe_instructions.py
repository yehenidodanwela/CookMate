# recipes_model/evaluate.py
import openai
import json

openai.api_key = "<YOUR_API_KEY>"  # Or set via environment variable

def get_recipe_instructions(recipes: list):
    """
    Sends a list of recommended recipes to OpenAI
    to get detailed step-by-step instructions.
    """
    if not recipes:
        return []

    prompt = f"Provide detailed step-by-step instructions for these recipes in JSON:\n{json.dumps(recipes)}"

    response = openai.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {"role": "system", "content": "You are a professional Sri Lankan chef AI."},
            {"role": "user", "content": prompt}
        ],
        temperature=0.7
    )

    ai_output = response.choices[0].message.content
    # Clean GPT code fences ```json if present
    ai_output = ai_output.replace("```json", "").replace("```", "").strip()

    try:
        return json.loads(ai_output)
    except json.JSONDecodeError:
        return []
