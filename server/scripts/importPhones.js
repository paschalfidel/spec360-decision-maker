/**
 * importPhones.js
 * Clears the phones collection and re-imports from data/phones.json
 * 
 * Usage:  node scripts/importPhones.js
 * Alias:  npm run import
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Phone from "../models/Phone.js";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const phones    = JSON.parse(
  readFileSync(join(__dirname, "../data/phones.json"), "utf-8")
);

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    await Phone.deleteMany({});
    console.log("🗑️  Cleared existing phones");

    const inserted = await Phone.insertMany(phones);
    console.log(`✅ Imported ${inserted.length} phones`);

    // Quick sanity check
    const foldable = await Phone.countDocuments({ isFoldable: true });
    const cameras  = await Phone.aggregate([
      { $group: { _id: "$cameraCount", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    console.log(`📱 Foldable phones in DB: ${foldable}`);
    console.log("📷 Camera count distribution:", cameras.map(c => `${c._id}cam: ${c.count}`).join(", "));

    process.exit(0);
  } catch (err) {
    console.error("❌ Import failed:", err.message);
    process.exit(1);
  }
};

run();