import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDb } from "./config/database.js";
import authRoutes from "./routes/auth.js";
import taskRoutes from "./routes/tasks.js";
import habitRoutes from "./routes/habits.js";
import noteRoutes from "./routes/notes.js";
import financeRoutes from "./routes/finance.js";

const PORT = Number(process.env.PORT) || 4000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/personal_manager";

if (!process.env.JWT_SECRET) {
  console.warn("Warning: JWT_SECRET is not set. Set it in .env for production.");
  process.env.JWT_SECRET = "dev-only-insecure-secret-change-me";
}

await connectDb(MONGODB_URI);

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);
app.use("/habits", habitRoutes);
app.use("/notes", noteRoutes);
app.use("/finance", financeRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, () => {
  console.log(`API http://localhost:${PORT}`);
});
