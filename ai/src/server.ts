import express, { Application } from "express";
import cors from "cors";
import recipeRoutes from "./routes/recipeRoutes.js"; // ✅ keep the .js for ESM



const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", recipeRoutes);

// Port
const PORT: number = Number(process.env.PORT) || 5000;

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

