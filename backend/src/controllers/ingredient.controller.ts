import { type Request, type Response } from "express";
import { Ingredient } from "../models/ingredient.model";

export const getAllIngredients = async (_req: Request, res: Response) => {
  try {
    const ingredients = await Ingredient.find().sort({ name: 1 });
    return res.status(200).json(ingredients);
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

export const createIngredient = async (req: Request, res: Response) => {
  try {
    const { name, category, origin, parentIngredient } = req.body as {
      name?: string;
      category?: string;
      origin?: string;
      parentIngredient?: string;
    };

    if (!name || !category || !origin) {
      return res.status(400).json({ message: "name, category and origin are required" });
    }

    const payload: {
      name: string;
      category: string;
      origin: string;
      parentIngredient?: string;
    } = { name, category, origin };

    if (parentIngredient) payload.parentIngredient = parentIngredient;

    const created = await Ingredient.create(payload);
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
};

export const deleteIngredient = async (req: Request, res: Response) => {
  try {
    const deleted = await Ingredient.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Ingredient not found" });
    }

    return res.status(200).json({ message: "Ingredient deleted" });
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

