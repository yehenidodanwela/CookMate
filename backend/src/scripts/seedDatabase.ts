import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

import { Allergy } from "../models/allergy.model";
import { Ingredient } from "../models/ingredient.model";
import { Cuisine } from "../models/cuisine.model";
import { MealType } from "../models/mealType.model";
import { Preference } from "../models/preference.model";

dotenv.config();

type SeedFile = {
  name: string;
  model: { deleteMany: (filter: object) => Promise<unknown>; insertMany: (docs: unknown[]) => Promise<unknown> };
};

async function seedDB() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing in your .env file");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB... 🚀");

    const fileList: SeedFile[] = [
      { name: "allergies.json", model: Allergy },
      { name: "ingredients.json", model: Ingredient },
      { name: "cuisine.json", model: Cuisine },
      { name: "mealType.json", model: MealType },
      { name: "preference.json", model: Preference },
    ];

    const candidateRoots = [
      // Preferred location (if you move JSON files here)
      path.join(process.cwd(), "src", "seed", "data"),
      // Backwards-compatible location (current repo location)
      path.join(process.cwd(), "..", "database", "data"),
    ];

    const getDataPath = (file: string) => {
      for (const root of candidateRoots) {
        const p = path.join(root, file);
        if (fs.existsSync(p)) return p;
      }
      return path.join(candidateRoots[0], file);
    };

    for (const fileObj of fileList) {
      const filePath = getDataPath(fileObj.name);

      if (!fs.existsSync(filePath)) {
        console.warn(`⚠️ Warning: ${fileObj.name} not found. Skipping...`);
        continue;
      }

      try {
        const rawData = fs.readFileSync(filePath, "utf-8");
        const parsedData = JSON.parse(rawData) as unknown[];

        await fileObj.model.deleteMany({});
        await fileObj.model.insertMany(parsedData);

        console.log(`✅ ${fileObj.name} Seeded Successfully`);
      } catch (jsonErr) {
        console.error(`\n❌ ERROR in file: ${fileObj.name}`);
        console.error(`Details: ${(jsonErr as Error).message}`);
        throw jsonErr;
      }
    }

    console.log("\n✨ All data imported successfully. Database is ready!");
    process.exit(0);
  } catch (err) {
    console.error("\n❌ Fatal Error during seeding:", (err as Error).message);
    process.exit(1);
  }
}

seedDB();

