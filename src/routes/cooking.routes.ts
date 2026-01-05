import { Router } from "express";

const router = Router();

router.post("/start", (req, res) => {
  res.json({ message: "Cooking start endpoint (placeholder)" });
});

export default router;
