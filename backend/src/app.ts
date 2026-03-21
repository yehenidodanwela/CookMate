import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";

import "./config/firebase";

import sessionRoutes from "./routes/session.routes";
import authRoutes from "./routes/auth.routes";
import recipeRoutes from "./routes/recipe.routes";
import allergyRoutes from "./routes/allergy.routes";
import cuisineRoutes from "./routes/cuisine.routes";
import ingredientRoutes from "./routes/ingredient.routes";
import mealTypeRoutes from "./routes/mealType.routes";
import preferenceRoutes from "./routes/preference.routes";
import deviceRoutes from "./routes/device.routes";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/api/session", sessionRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/allergies", allergyRoutes);
app.use("/api/cuisines", cuisineRoutes);
app.use("/api/ingredients", ingredientRoutes);
app.use("/api/mealtypes", mealTypeRoutes);
app.use("/api/preferences", preferenceRoutes);
app.use("/api/devices", deviceRoutes);
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "CookMate Session API is running 🍳",
    timestamp: new Date().toISOString(),
  });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

export default app;