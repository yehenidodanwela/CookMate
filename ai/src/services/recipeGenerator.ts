import { UserInput, Recipe } from "./recipeValidator.js"; // ✅ add .js
import { buildRecipePrompt } from "./promptBuilder.js";     // ✅ add .js
import OpenAI from "openai";
import { config } from "dotenv";

config();


const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateRecipes(userInput: UserInput): Promise<Recipe[]> {
  try {
    const prompt: string = buildRecipePrompt(userInput);

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "You are a professional Sri Lankan chef AI." },
        { role: "user", content: prompt }
      ],
      temperature: 0.7
    });

    const aiRaw: string = response.choices[0].message?.content ?? "";

    // Clean GPT code fences ```json if present
    const cleaned: string = aiRaw.replace(/```json|```/g, "").trim();

    try {
      const parsed = JSON.parse(cleaned);
      const recipes: Recipe[] = parsed.recipes ?? [];
      return recipes;
    } catch (parseError) {
      console.error("Error parsing AI output:", cleaned, parseError);
      return [];
    }
  } catch (error: any) {
    // TypeScript doesn’t know the type of error, so use 'any'
    console.error("Error generating recipes:", error?.message ?? error);
    return [];
  }
}


