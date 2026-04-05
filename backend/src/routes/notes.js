import { Router } from "express";
import { Note } from "../models/Note.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();
router.use(authMiddleware);

router.get("/", async (req, res) => {
  const notes = await Note.find({ userId: req.userId }).sort({ updatedAt: -1 });
  res.json(notes);
});

router.post("/", async (req, res) => {
  const note = await Note.create({
    userId: req.userId,
    title: String(req.body?.title ?? "").trim(),
    body: String(req.body?.body ?? ""),
  });
  res.status(201).json(note);
});

router.put("/:id", async (req, res) => {
  const note = await Note.findOne({ _id: req.params.id, userId: req.userId });
  if (!note) return res.status(404).json({ error: "Not found" });
  if (typeof req.body?.title === "string") note.title = req.body.title.trim();
  if (typeof req.body?.body === "string") note.body = req.body.body;
  await note.save();
  res.json(note);
});

router.delete("/:id", async (req, res) => {
  const r = await Note.deleteOne({ _id: req.params.id, userId: req.userId });
  if (r.deletedCount === 0) return res.status(404).json({ error: "Not found" });
  res.status(204).send();
});

export default router;
