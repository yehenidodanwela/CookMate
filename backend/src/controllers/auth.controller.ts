import { Request, Response } from "express";

export const createProfile = async (req: Request, res: Response) => {
  return res.status(201).json({
    message: "User profile created (placeholder)"
  });
};
