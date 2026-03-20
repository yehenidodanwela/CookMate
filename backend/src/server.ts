import app from "./app";
import dotenv from "dotenv";
import { connectMongo } from "./config/mongo";

import "./services/iot/mqttListener";

dotenv.config();

const PORT = process.env.PORT ?? 5001;

(async () => {
  try {
    await connectMongo();
  } catch (err) {
    console.error("❌ MongoDB connection failed:", err);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 CookMate Backend running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/health\n`);
  });
})();