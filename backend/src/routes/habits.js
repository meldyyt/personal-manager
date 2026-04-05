import { Router } from "express";
import { Habit } from "../models/Habit.js";
import { authMiddleware } from "../middleware/auth.js";
import { computeStreak, dateKey, totalCompletions } from "../utils/habitStats.js";

const router = Router();
router.use(authMiddleware);

function enrich(habit) {
  const o = habit.toObject();
  const completions = o.completions || [];
  return {
    ...o,
    streak: computeStreak(completions),
    totalDone: totalCompletions(completions),
  };
}

router.get("/", async (req, res) => {
  const habits = await Habit.find({ userId: req.userId }).sort({ createdAt: -1 });
  res.json(habits.map(enrich));
});

router.post("/", async (req, res) => {
  const name = String(req.body?.name || "").trim();
  if (!name) return res.status(400).json({ error: "Name required" });
  const habit = await Habit.create({ userId: req.userId, name, completions: [] });
  res.status(201).json(enrich(habit));
});

router.post("/:id/done-today", async (req, res) => {
  const habit = await Habit.findOne({ _id: req.params.id, userId: req.userId });
  if (!habit) return res.status(404).json({ error: "Not found" });
  const key = dateKey(new Date());
  if (!habit.completions.includes(key)) {
    habit.completions.push(key);
    await habit.save();
  }
  res.json(enrich(habit));
});

router.delete("/:id", async (req, res) => {
  const r = await Habit.deleteOne({ _id: req.params.id, userId: req.userId });
  if (r.deletedCount === 0) return res.status(404).json({ error: "Not found" });
  res.status(204).send();
});

export default router;
