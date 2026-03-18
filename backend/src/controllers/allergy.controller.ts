import { type Request, type Response } from "express";
import { Allergy } from "../models/allergy.model";

export const getAllAllergies = async (_req: Request, res: Response) => {
  try {
    const allergies = await Allergy.find().sort({ allergy_name: 1 });
    return res.status(200).json(allergies);
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

export const createAllergy = async (req: Request, res: Response) => {
  try {
    const { allergy_name } = req.body as { allergy_name?: string };

    if (!allergy_name) {
      return res.status(400).json({ message: "allergy_name is required" });
    }

    const created = await Allergy.create({ allergy_name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
};

export const deleteAllergy = async (req: Request, res: Response) => {
  try {
    const deleted = await Allergy.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Allergy not found" });
    }

    return res.status(200).json({ message: "Allergy deleted" });
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

