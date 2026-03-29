import { Schema, model, type InferSchemaType } from "mongoose";

const allergySchema = new Schema(
  {
    allergy_name: { type: String, required: true },
  },
  { timestamps: false }
);

export type AllergyDocument = InferSchemaType<typeof allergySchema>;
export const Allergy = model("Allergy", allergySchema);

