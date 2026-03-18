import { Schema, model, type InferSchemaType } from "mongoose";

const mealTypeSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
  },
  { timestamps: false }
);

export type MealTypeDocument = InferSchemaType<typeof mealTypeSchema>;
export const MealType = model("MealType", mealTypeSchema);

