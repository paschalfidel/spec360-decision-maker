/**
 * importPhones.js
 * One-time script to seed MongoDB from phones.json
 *
 * Usage:
 *   node scripts/importPhones.js
 *
 * Make sure MONGO_URI is set in your .env file first.
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Phone from "../models/Phone.js";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const phones = JSON.parse(
  readFileSync(join(__dirname, "../data/phones.json"), "utf-8")
);

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing phones to avoid duplicates on re-run
    await Phone.deleteMany({});
    console.log("🗑️  Cleared existing phones");

    const inserted = await Phone.insertMany(phones);
    console.log(`✅ Imported ${inserted.length} phones successfully`);

    process.exit(0);
  } catch (err) {
    console.error("❌ Import failed:", err.message);
    process.exit(1);
  }
};

run();