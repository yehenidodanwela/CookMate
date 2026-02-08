import OpenAI from "openai";
import { config } from "dotenv";
import { buildRecipePrompt } from "./promptBuilder.js";

config(); // load .env

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function generateRecipes(userInput) {
  try {
    const prompt = buildRecipePrompt(userInput);

    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: "You are a professional Sri Lankan chef AI." },
        { role: "user", content: prompt }
      ],
      temperature: 0.7
    });

    const aiRaw = response.choices[0].message.content;

    // Clean GPT code fences ```json if present
    const cleaned = aiRaw.replace(/```json|```/g, "").trim();

    try {
      const recipes = JSON.parse(cleaned).recipes;
      return recipes || [];
    } catch (parseError) {
      console.error("Error parsing AI output:", cleaned);
      return [];
    }
  } catch (error) {
    console.error("Error generating recipes:", error.message);
    return [];
  }
}

