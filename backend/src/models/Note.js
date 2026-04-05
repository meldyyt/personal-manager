import mongoose from "mongoose";

const noteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, default: "", trim: true },
    body: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Note = mongoose.model("Note", noteSchema);
