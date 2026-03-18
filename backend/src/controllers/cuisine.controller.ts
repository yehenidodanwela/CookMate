import { type Request, type Response } from "express";
import { Cuisine } from "../models/cuisine.model";

export const getAllCuisines = async (_req: Request, res: Response) => {
  try {
    const cuisines = await Cuisine.find().sort({ name: 1 });
    return res.status(200).json(cuisines);
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

export const createCuisine = async (req: Request, res: Response) => {
  try {
    const { name } = req.body as { name?: string };

    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const created = await Cuisine.create({ name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
};

export const deleteCuisine = async (req: Request, res: Response) => {
  try {
    const deleted = await Cuisine.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Cuisine not found" });
    }

    return res.status(200).json({ message: "Cuisine deleted" });
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

