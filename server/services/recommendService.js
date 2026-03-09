import Phone from "../models/Phone.js";

/**
 * Budget tier → price range map.
 * Matches the option strings in questions.js exactly.
 */
const BUDGET_RANGES = {
  "Below ₦300k":    { min: 0,      max: 299999  },
  "₦300k - ₦700k": { min: 300000, max: 700000  },
  "Above ₦700k":    { min: 700001, max: Infinity },
};

/**
 * recommendPhones(answers) → Array of 2 phone documents (top scorers within budget)
 *
 * Scoring (all additive):
 *  - OS match:          +5
 *  - camera pref:       phone.cameraScore × 1.5
 *  - gaming pref:       phone.gamingScore × 1.5
 *  - battery pref:      phone.batteryScore × 1.0
 *  - storage pref:      +4 if matches, +2 if ≥ requested
 *  - condition pref:    +3 exact match
 *  - performance:       phone.performanceScore × 0.5 (always applied as tiebreaker)
 */
export const recommendPhones = async (answers) => {
  const { budget, os, camera, gaming, battery, storage, condition } = answers;

  // ── 1. HARD budget filter ────────────────────────────────────────
  const range = BUDGET_RANGES[budget] ?? BUDGET_RANGES["₦300k - ₦700k"];

  const query = {
    isAvailable: true,
    price: { $gte: range.min, $lte: range.max === Infinity ? 99999999 : range.max },
  };

  // OS hard filter if a preference was given
  if (os === "iOS")     query.os = "iOS";
  if (os === "Android") query.os = "Android";

  const phones = await Phone.find(query).lean();

  if (!phones.length) {
    // Fallback: ignore OS filter and return cheapest available phones
    const fallback = await Phone.find({
      isAvailable: true,
      price: { $gte: range.min, $lte: range.max === Infinity ? 99999999 : range.max },
    })
      .sort({ price: 1 })
      .limit(2)
      .lean();
    return fallback;
  }

  // ── 2. Score eligible phones ─────────────────────────────────────
  const storageOrder = ["32GB", "64GB", "128GB", "256GB", "512GB", "1TB"];
  const storageRank  = (s) => storageOrder.indexOf(s ?? "");

  const preferredStorageRank = (() => {
    if (storage === "512GB+") return storageRank("512GB");
    if (storage === "256GB+") return storageRank("256GB");
    return storageRank("128GB"); // "128GB is fine"
  })();

  // Condition mapping — treat "Open Box / UK Used" (quiz answer) as UK Used
  const normaliseCondition = (ans) => {
    if (ans === "Open Box / UK Used") return "UK Used";
    return ans; // "Brand New"
  };
  const preferredCondition = normaliseCondition(condition);

  const scored = phones.map((phone) => {
    let score = 0;

    // Camera
    if (camera === "Yes") score += phone.cameraScore * 1.5;

    // Gaming
    if (gaming === "Yes") score += phone.gamingScore * 1.5;

    // Battery
    if (battery === "Yes") score += phone.batteryScore;

    // Storage — reward meeting or exceeding the preference
    const phoneStorageRank = storageRank(phone.storage);
    if (phoneStorageRank === preferredStorageRank) {
      score += 4;
    } else if (phoneStorageRank > preferredStorageRank) {
      score += 2; // exceeds requirement — still good, slight bonus
    }

    // Condition
    if (preferredCondition && phone.condition === preferredCondition) score += 3;

    // Performance — always a tiebreaker
    score += phone.performanceScore * 0.5;

    return { ...phone, score };
  });

  // ── 3. Sort descending and return top 2 ─────────────────────────
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 2);
};