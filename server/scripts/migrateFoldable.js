/**
 * migrateFoldable.js
 * 
 * One-time migration that patches every existing Phone document in MongoDB
 * to set the correct isFoldable and cameraCount values based on the phone name.
 *
 * Run this if you imported phones BEFORE isFoldable was added to the schema:
 *   node scripts/migrateFoldable.js
 *
 * It is safe to run multiple times (idempotent).
 */

import mongoose from "mongoose";
import dotenv from "dotenv";
import Phone from "../models/Phone.js";

dotenv.config();

const getCameraCount = (name, brand) => {
  const n = name.toLowerCase();
  if (n.includes("fold"))  return 3;
  if (n.includes("flip"))  return 2;
  if (brand === "Apple") {
    if (/iphone (se|6|7 \(|8 \()/.test(n)) return 1;
    if (n.includes("pro"))  return 3;
    if (/7 plus|8 plus|iphone x|iphone xr|iphone xs|iphone 1[1-7]/.test(n)) return 2;
    return 1;
  }
  if (brand === "Samsung") {
    if (n.includes("ultra")) return 4;
    if (/s2[1-6]/.test(n))   return 3;
    if (/a1[3-7]|a2[3-6]|a3[2-6]|a5[3-6]|m5/.test(n)) return 3;
    return 2;
  }
  return 2;
};

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("✅ Connected to MongoDB");

  const phones = await Phone.find({});
  console.log(`📱 Found ${phones.length} phones to check`);

  let updated = 0;
  const bulkOps = phones.map((phone) => {
    const isFoldable   = /fold|flip/i.test(phone.name);
    const cameraCount  = getCameraCount(phone.name, phone.brand);
    const needsUpdate  =
      phone.isFoldable  !== isFoldable ||
      phone.cameraCount !== cameraCount;

    if (!needsUpdate) return null;
    updated++;
    return {
      updateOne: {
        filter: { _id: phone._id },
        update: { $set: { isFoldable, cameraCount } },
      },
    };
  }).filter(Boolean);

  if (bulkOps.length) {
    await Phone.bulkWrite(bulkOps);
    console.log(`✅ Patched ${updated} documents`);
  } else {
    console.log("✅ All documents already up-to-date — nothing to patch");
  }

  // Verify
  const foldCount = await Phone.countDocuments({ isFoldable: true });
  console.log(`📊 Total isFoldable=true after migration: ${foldCount}`);

  process.exit(0);
};

run().catch((err) => {
  console.error("❌ Migration failed:", err.message);
  process.exit(1);
});