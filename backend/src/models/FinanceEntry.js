import mongoose from "mongoose";

const financeEntrySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amount: { type: Number, required: true },
    description: { type: String, default: "", trim: true },
    type: { type: String, enum: ["income", "expense"], required: true },
    occurredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

financeEntrySchema.index({ userId: 1, occurredAt: -1 });

export const FinanceEntry = mongoose.model("FinanceEntry", financeEntrySchema);
