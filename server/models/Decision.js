import mongoose from "mongoose";

const decisionSchema = new mongoose.Schema(
  {
    answers: { type: Object, required: true },
    // Array of 2 recommended phone IDs (top picks)
    recommendations: [{ type: mongoose.Schema.Types.ObjectId, ref: "Phone" }]
  },
  { timestamps: true }
);

export default mongoose.model("Decision", decisionSchema);