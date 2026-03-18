import { Schema, model, type InferSchemaType } from "mongoose";

const cuisineSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
  },
  { timestamps: false }
);

export type CuisineDocument = InferSchemaType<typeof cuisineSchema>;
export const Cuisine = model("Cuisine", cuisineSchema);

