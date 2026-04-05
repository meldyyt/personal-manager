import mongoose from "mongoose";

const habitSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true },
    completions: [{ type: String }],
  },
  { timestamps: true }
);

export const Habit = mongoose.model("Habit", habitSchema);
