import app from "./app";
import dotenv from "dotenv";

dotenv.config();

const PORT = process.env.PORT ?? 5001;

app.listen(PORT, () => {
  console.log(`\n🚀 CookMate Session API running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health\n`);
});