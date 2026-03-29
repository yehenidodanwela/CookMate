import { type Request, type Response } from "express";
import { MealType } from "../models/mealType.model";

export const getAllMealTypes = async (_req: Request, res: Response) => {
  try {
    const mealTypes = await MealType.find().sort({ name: 1 });
    return res.status(200).json(mealTypes);
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

export const createMealType = async (req: Request, res: Response) => {
  try {
    const { name } = req.body as { name?: string };

    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const created = await MealType.create({ name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
};

export const deleteMealType = async (req: Request, res: Response) => {
  try {
    const deleted = await MealType.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Meal type not found" });
    }

    return res.status(200).json({ message: "Meal type deleted" });
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

