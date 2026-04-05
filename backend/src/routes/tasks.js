import { Router } from "express";
import { Task } from "../models/Task.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();
router.use(authMiddleware);

router.get("/", async (req, res) => {
  const tasks = await Task.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(tasks);
});

router.post("/", async (req, res) => {
  const title = String(req.body?.title || "").trim();
  if (!title) return res.status(400).json({ error: "Title required" });
  const task = await Task.create({ userId: req.userId, title });
  res.status(201).json(task);
});

router.patch("/:id", async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.userId });
  if (!task) return res.status(404).json({ error: "Not found" });
  if (typeof req.body?.done === "boolean") task.done = req.body.done;
  if (typeof req.body?.title === "string" && req.body.title.trim()) task.title = req.body.title.trim();
  await task.save();
  res.json(task);
});

router.delete("/:id", async (req, res) => {
  const r = await Task.deleteOne({ _id: req.params.id, userId: req.userId });
  if (r.deletedCount === 0) return res.status(404).json({ error: "Not found" });
  res.status(204).send();
});

export default router;
