import { type Request, type Response } from "express";
import { Preference } from "../models/preference.model";

export const getAllPreferences = async (_req: Request, res: Response) => {
  try {
    const preferences = await Preference.find().sort({ name: 1 });
    return res.status(200).json(preferences);
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

export const createPreference = async (req: Request, res: Response) => {
  try {
    const { name } = req.body as { name?: string };

    if (!name) {
      return res.status(400).json({ message: "name is required" });
    }

    const created = await Preference.create({ name });
    return res.status(201).json(created);
  } catch (error) {
    return res.status(400).json({ message: (error as Error).message });
  }
};

export const deletePreference = async (req: Request, res: Response) => {
  try {
    const deleted = await Preference.findByIdAndDelete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ message: "Preference not found" });
    }

    return res.status(200).json({ message: "Preference deleted" });
  } catch (error) {
    return res.status(500).json({ message: (error as Error).message });
  }
};

