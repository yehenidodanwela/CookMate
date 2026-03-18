import { Schema, model, type InferSchemaType } from "mongoose";

const ingredientSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    parentIngredient: { type: String, default: null },
    origin: { type: String, required: true },
  },
  { timestamps: false }
);

export type IngredientDocument = InferSchemaType<typeof ingredientSchema>;
export const Ingredient = model("Ingredient", ingredientSchema);

