import { Router } from "express";
import { FinanceEntry } from "../models/FinanceEntry.js";
import { authMiddleware } from "../middleware/auth.js";

const router = Router();
router.use(authMiddleware);

function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

router.get("/", async (req, res) => {
  const entries = await FinanceEntry.find({ userId: req.userId }).sort({ occurredAt: -1 }).limit(500);
  res.json(entries);
});

router.post("/", async (req, res) => {
  const amount = Number(req.body?.amount);
  const type = req.body?.type;
  const description = String(req.body?.description ?? "").trim();
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ error: "Positive amount required" });
  }
  if (type !== "income" && type !== "expense") {
    return res.status(400).json({ error: "type must be income or expense" });
  }
  let occurredAt = req.body?.occurredAt ? new Date(req.body.occurredAt) : new Date();
  if (Number.isNaN(occurredAt.getTime())) occurredAt = new Date();
  const entry = await FinanceEntry.create({
    userId: req.userId,
    amount,
    description,
    type,
    occurredAt,
  });
  res.status(201).json(entry);
});

router.delete("/:id", async (req, res) => {
  const r = await FinanceEntry.deleteOne({ _id: req.params.id, userId: req.userId });
  if (r.deletedCount === 0) return res.status(404).json({ error: "Not found" });
  res.status(204).send();
});

router.get("/stats", async (req, res) => {
  const now = new Date();
  const dayStart = startOfDay(now);
  const weekStart = startOfDay(addDays(now, -6));
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const entries = await FinanceEntry.find({ userId: req.userId });
  const sumRange = (from, to) => {
    let income = 0;
    let expense = 0;
    for (const e of entries) {
      const t = new Date(e.occurredAt).getTime();
      if (t >= from.getTime() && t <= to.getTime()) {
        if (e.type === "income") income += e.amount;
        else expense += e.amount;
      }
    }
    return { income, expense, balance: income - expense };
  };

  const endOfToday = addDays(dayStart, 1);
  const endOfWeek = addDays(weekStart, 7);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const allIncome = entries.filter((e) => e.type === "income").reduce((s, e) => s + e.amount, 0);
  const allExpense = entries.filter((e) => e.type === "expense").reduce((s, e) => s + e.amount, 0);

  res.json({
    total: { income: allIncome, expense: allExpense, balance: allIncome - allExpense },
    day: sumRange(dayStart, endOfToday),
    week: sumRange(weekStart, endOfWeek),
    month: sumRange(monthStart, endOfMonth),
  });
});

export default router;
