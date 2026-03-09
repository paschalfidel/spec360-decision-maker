import mongoose from "mongoose";

const phoneSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },      // "Apple" | "Samsung"
    price: { type: Number, required: true },       // raw naira value e.g. 700000
    os: { type: String, required: true },          // "iOS" | "Android"
    storage: { type: String },                     // "128GB", "256GB", etc.
    cameraScore: { type: Number, min: 1, max: 10 },
    gamingScore: { type: Number, min: 1, max: 10 },
    batteryScore: { type: Number, min: 1, max: 10 },
    performanceScore: { type: Number, min: 1, max: 10 },
    condition: {
      type: String,
      enum: ["Brand New", "UK Used", "Canada Used", "US Used", "Nigeria Used", "Open Box"],
      default: "Brand New"
    },
    isAvailable: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Virtual: derive budget tier from price so queries are easy
phoneSchema.virtual("budgetTier").get(function () {
  if (this.price < 300000) return "Below ₦300k";
  if (this.price <= 700000) return "₦300k - ₦700k";
  return "Above ₦700k";
});

// Index for fast filtering
phoneSchema.index({ price: 1, os: 1, isAvailable: 1 });

export default mongoose.model("Phone", phoneSchema);