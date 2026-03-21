import { Router, Request, Response } from "express";

const router = Router();

// Temporary in-memory storage
let devices: any[] = [];

// CREATE
router.post("/", (req: Request, res: Response) => {
  const newDevice = { id: Date.now().toString(), ...req.body };
  devices.push(newDevice);
  res.status(201).json(newDevice);
});

// READ ALL
router.get("/", (req: Request, res: Response) => {
  res.json(devices);
});

// READ ONE
router.get("/:id", (req: Request, res: Response) => {
  const device = devices.find(d => d.id === req.params.id);
  if (!device) return res.status(404).json({ error: "Not found" });
  res.json(device);
});

// UPDATE
router.put("/:id", (req: Request, res: Response) => {
  const index = devices.findIndex(d => d.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Not found" });

  devices[index] = { ...devices[index], ...req.body };
  res.json(devices[index]);
});

// DELETE
router.delete("/:id", (req: Request, res: Response) => {
  devices = devices.filter(d => d.id !== req.params.id);
  res.json({ message: "Deleted successfully" });
});

export default router;