import dotenv from 'dotenv';
dotenv.config();
/*import dns from "dns";
dns.setDefaultResultOrder("ipv4first");*/

import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes";
console.log(process.env.GOOGLE_APPLICATION_CREDENTIALS);
const app: express.Application = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.listen(5000, () => {
  console.log("Backend running on port 5000");
});