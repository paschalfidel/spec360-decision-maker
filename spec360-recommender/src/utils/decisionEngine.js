/**
 * Spec360 Decision Engine
 *
 * Strategy:
 * 1. HARD FILTER — each phone is assigned a budget tier. Only phones
 *    within the user's chosen tier are ever considered. No flagship can
 *    win if the user picked a lower budget tier.
 * 2. SCORE — rank the eligible phones by OS, camera, gaming, battery,
 *    storage, form factor, and condition preferences.
 * 3. RETURN the key of the highest-scoring eligible phone.
 */

// ── Budget tier map ────────────────────────────────────────────────────────
// Every key must match phonesData.js exactly.
// Tiers match the option strings in questions.js exactly.
const PHONE_TIERS = {
  // ── ₦300k - ₦700k ───────────────────────────────────────────────
  iphoneXR:              "₦300k - ₦700k",
  iphone13:              "₦300k - ₦700k",
  iphone15OpenBox:       "₦300k - ₦700k",
  samsungS24PlusOpenBox: "₦300k - ₦700k",
  samsungFlip6_256:      "₦300k - ₦700k",

  // ── Above ₦700k ─────────────────────────────────────────────────
  iphone16_128:          "Above ₦700k",
  iphone16_256:          "Above ₦700k",
  iphone16Pro_128:       "Above ₦700k",
  iphone16ProMax_256:    "Above ₦700k",
  iphone17ProMax_256:    "Above ₦700k",
  iphone17ProMax_512:    "Above ₦700k",
  samsungS23Ultra:       "Above ₦700k",
  samsungS24Ultra_256:   "Above ₦700k",
  samsungS24Ultra_512:   "Above ₦700k",
  samsungS25Ultra:       "Above ₦700k",
  samsungFold6_256:      "Above ₦700k",
  samsungFold7_512:      "Above ₦700k",
};

export const calculateRecommendation = (answers) => {
  const { budget, os, camera, gaming, battery, storage, formFactor, condition } = answers;

  // ── Step 1: HARD budget filter ────────────────────────────────────────────
  // Phones outside the chosen tier are NEVER scored — they cannot win.
  let eligible = Object.keys(PHONE_TIERS).filter((key) => {
    if (budget === "Below ₦300k") {
      // Nothing in stock is truly below ₦300k — use the cheapest tier
      // and Result.jsx will show a "closest to your budget" notice.
      return PHONE_TIERS[key] === "₦300k - ₦700k";
    }
    return PHONE_TIERS[key] === budget;
  });

  // Safety net — avoids a crash if something is misconfigured
  if (eligible.length === 0) eligible = Object.keys(PHONE_TIERS);

  // ── Step 2: Score ONLY eligible phones ───────────────────────────────────
  const scores = {};
  eligible.forEach((k) => (scores[k] = 0));

  // Only bumps keys that survived the budget filter
  const bump = (keys, pts) =>
    keys.forEach((k) => { if (k in scores) scores[k] += pts; });

  // OS
  const iPhones  = ["iphoneXR","iphone13","iphone15OpenBox","iphone16_128","iphone16_256",
                    "iphone16Pro_128","iphone16ProMax_256","iphone17ProMax_256","iphone17ProMax_512"];
  const androids = ["samsungS23Ultra","samsungS24Ultra_256","samsungS24Ultra_512",
                    "samsungS24PlusOpenBox","samsungS25Ultra","samsungFold6_256",
                    "samsungFold7_512","samsungFlip6_256"];

  if (os === "iOS")     bump(iPhones,  5);
  if (os === "Android") bump(androids, 5);
  // "No Preference" → no OS bump; features decide

  // Camera
  if (camera === "Yes") {
    bump(["iphone16Pro_128","iphone16ProMax_256","iphone17ProMax_256","iphone17ProMax_512",
          "samsungS23Ultra","samsungS24Ultra_256","samsungS24Ultra_512","samsungS25Ultra"], 5);
    bump(["iphone13","iphone15OpenBox","samsungS24PlusOpenBox"], 3);
    bump(["iphoneXR"], 1);
  }

  // Gaming
  if (gaming === "Yes") {
    bump(["iphone16_128","iphone16_256","iphone16Pro_128","iphone16ProMax_256",
          "iphone17ProMax_256","iphone17ProMax_512",
          "samsungS24Ultra_256","samsungS24Ultra_512","samsungS25Ultra"], 4);
    bump(["iphone13","iphone15OpenBox","samsungS23Ultra","samsungS24PlusOpenBox"], 2);
  }

  // Battery
  if (battery === "Yes") {
    bump(["samsungS23Ultra","samsungS24Ultra_256","samsungS24Ultra_512","samsungS25Ultra",
          "iphone16ProMax_256","iphone17ProMax_256","iphone17ProMax_512"], 3);
    bump(["iphone16_128","iphone16_256","samsungS24PlusOpenBox","samsungFlip6_256"], 2);
    bump(["iphone13","iphone15OpenBox","iphoneXR"], 1);
  }

  // Storage
  if (storage === "512GB+") {
    bump(["iphone17ProMax_512","samsungS24Ultra_512","samsungFold7_512"], 4);
  } else if (storage === "256GB+") {
    bump(["iphone16_256","iphone16ProMax_256","iphone17ProMax_256",
          "samsungS24Ultra_256","samsungFold6_256","samsungFlip6_256"], 3);
  }

  // Form factor
  if (formFactor === "Foldable / Flip") {
    bump(["samsungFold6_256","samsungFold7_512"], 6);
    bump(["samsungFlip6_256"], 5);
  }

  // Condition
  if (condition === "Open Box / UK Used") {
    bump(["iphone15OpenBox","iphone16Pro_128","iphone16ProMax_256","samsungS24PlusOpenBox"], 3);
  } else if (condition === "Brand New") {
    bump(["iphone16_128","iphone16_256","iphone17ProMax_256","iphone17ProMax_512",
          "samsungS23Ultra","samsungS24Ultra_256","samsungS24Ultra_512",
          "samsungS25Ultra","samsungFold6_256","samsungFold7_512",
          "samsungFlip6_256","iphoneXR","iphone13"], 2);
  }

  // ── Step 3: Return the highest scorer among eligible phones ──────────────
  return Object.keys(scores).reduce((a, b) =>
    scores[a] >= scores[b] ? a : b
  );
};

// ── Helper exported for Result.jsx ────────────────────────────────────────
export const isBelowMinBudget = (budget) => budget === "Below ₦300k";