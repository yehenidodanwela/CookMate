import { Schema, model, type InferSchemaType } from "mongoose";

const preferenceSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
  },
  { timestamps: false }
);

export type PreferenceDocument = InferSchemaType<typeof preferenceSchema>;
export const Preference = model("Preference", preferenceSchema);

