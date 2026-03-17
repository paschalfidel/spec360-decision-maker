import mongoose from "mongoose";

const phoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    price: { type: Number, required: true },
    os: { type: String, required: true },
    storage: { type: String },
    cameraScore: { type: Number, min: 1, max: 10 },
    gamingScore: { type: Number, min: 1, max: 10 },
    batteryScore: { type: Number, min: 1, max: 10 },
    performanceScore: { type: Number, min: 1, max: 10 },
    cameraCount: { type: Number, default: 2 },   // 1 | 2 | 3 | 4
    isFoldable: { type: Boolean, default: false },
    condition: {
      type: String,
      enum: ["Brand New", "UK Used", "Canada Used", "US Used", "Nigeria Used", "Open Box"],
      default: "Brand New"
    },
    isAvailable: { type: Boolean, default: true }
  },
  { timestamps: true }
);

phoneSchema.index({ price: 1, os: 1, isAvailable: 1, isFoldable: 1, cameraCount: 1 });

export default mongoose.model("Phone", phoneSchema);