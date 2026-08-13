import Phone from "../models/Phone.js";

// ── Budget tier → price range ─────────────────────────────────────────────
const BUDGET_RANGES = {
  "Below ₦200k":   { min: 0,       max: 199999  },
  "₦200k - ₦500k": { min: 200000,  max: 500000  },
  "₦500k - ₦800k": { min: 500001,  max: 800000  },
  "₦800k - ₦1.1M": { min: 800001,  max: 1100000 },
  "₦1.1M - ₦1.4M": { min: 1100001, max: 1400000 },
  "₦1.4M - ₦1.7M": { min: 1400001, max: 1700000 },
  "₦1.7M - ₦2M":   { min: 1700001, max: 2000000 },
  "Above ₦2M":      { min: 2000001, max: 99999999 },
};

const CAMERA_LABELS = { 1: "Single", 2: "Dual", 3: "Triple", 4: "Quad" };

const CAMERA_COUNT_MAP = {
  "Single (1 camera)":  1,
  "Dual (2 cameras)":   2,
  "Triple (3 cameras)": 3,
  "No Preference":      null,
};

// Regex that matches ALL foldable/flip phone names — works even if the
// isFoldable field is missing from old MongoDB documents
const FOLDABLE_NAME_REGEX = /fold|flip/i;

// ── Helpers ───────────────────────────────────────────────────────────────

const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const storageOrder = ["32GB", "64GB", "128GB", "256GB", "512GB", "1TB"];
const storageRank  = (s) => {
  const i = storageOrder.indexOf(s ?? "");
  return i === -1 ? 2 : i;
};

const scorePhone = (phone, answers, preferredStorageRank, preferredCondition) => {
  let score = 0;

  // Camera quality — accept both new and legacy answer strings
  const cameraImportant = ["Yes", "Yes — it's very important"].includes(answers.camera);
  if (cameraImportant) score += phone.cameraScore * 1.5;

  // Gaming
  if (answers.gaming === "Yes") score += phone.gamingScore * 1.5;

  // Battery — accept both answer strings
  const batteryImportant = ["Yes", "Critical — I hate charging often"].includes(answers.battery);
  if (batteryImportant) score += phone.batteryScore;

  // Usage-based boost (new question)
  if (answers.usage === "Photography")     score += phone.cameraScore * 1.2;
  if (answers.usage === "Gaming")          score += phone.gamingScore * 1.2 + phone.performanceScore * 0.5;
  if (answers.usage === "Business / Work") score += phone.performanceScore * 1.0;
  if (answers.usage === "Everyday Use")    score += phone.batteryScore * 0.5 + phone.performanceScore * 0.3;

  const phoneStorageRank = storageRank(phone.storage);
  if (phoneStorageRank === preferredStorageRank)    score += 4;
  else if (phoneStorageRank > preferredStorageRank) score += 2;

  if (preferredCondition && phone.condition === preferredCondition) score += 3;
  score += phone.performanceScore * 0.5;
  return score;
};

const pickTopRandom = (phones, n, scoreFn) => {
  if (!phones.length) return [];
  const scored   = phones.map(p => ({ ...p, score: scoreFn(p) }))
                         .sort((a, b) => b.score - a.score);
  const bandSize = Math.min(Math.max(n * 3, Math.ceil(scored.length * 0.3)), scored.length);
  return shuffle(scored.slice(0, bandSize)).slice(0, n);
};

const availableCameraCounts = (phones) =>
  [...new Set(phones.map(p => p.cameraCount))].filter(Boolean).sort((a, b) => a - b);

const formatCameraList = (counts) =>
  counts.map(c => `${CAMERA_LABELS[c] ?? c} (${c} camera${c > 1 ? "s" : ""})`).join(" and ");

// ── Foldable query — dual strategy ───────────────────────────────────────
// Strategy 1: query by isFoldable: true  (works after import/migrate)
// Strategy 2: query by name regex        (fallback for old documents)
// Whichever returns phones wins; results are deduped by _id.
const queryFoldables = async (priceFilter, osFilter) => {
  const base = { isAvailable: true, price: priceFilter, ...osFilter };

  const [byField, byName] = await Promise.all([
    Phone.find({ ...base, isFoldable: true }).lean(),
    Phone.find({ ...base, name: FOLDABLE_NAME_REGEX }).lean(),
  ]);

  // Deduplicate by _id string
  const seen = new Set();
  const merged = [];
  for (const p of [...byField, ...byName]) {
    const id = p._id.toString();
    if (!seen.has(id)) { seen.add(id); merged.push(p); }
  }
  return merged;
};

// ── Main export ───────────────────────────────────────────────────────────
export const recommendPhones = async (answers) => {
  const { budget, os, storage, formFactor, condition, cameraSetup, usage } = answers;

  const range             = BUDGET_RANGES[budget] ?? BUDGET_RANGES["₦200k - ₦500k"];
  const wantsFoldable     = formFactor === "Foldable / Flip";
  const noOsPref          = !os || os === "No Preference";
  const preferredCamCount = CAMERA_COUNT_MAP[cameraSetup] ?? null;

  const preferredStorageRank = (() => {
    if (storage === "1TB+")  return storageRank("1TB");
    if (storage === "512GB") return storageRank("512GB");
    if (storage === "256GB") return storageRank("256GB");
    if (storage === "128GB") return storageRank("128GB");
    return storageRank("64GB"); // "64GB is fine"
  })();

  const preferredCondition =
    condition === "Open Box / UK Used" ? "UK Used" : (condition ?? "");

  const priceFilter = { $gte: range.min, $lte: range.max };
  const scoreFn     = (phone) =>
    scorePhone(phone, answers, preferredStorageRank, preferredCondition);

  // ═══════════════════════════════════════════════════════════════════════
  // CASE 1 — FOLDABLE / FLIP
  // iPhones have no foldables so we never apply iOS filter here.
  // If user picked iOS + Foldable we still search all brands.
  // ═══════════════════════════════════════════════════════════════════════
  if (wantsFoldable) {
    // Only apply Android filter if user explicitly chose Android
    const osFilter = os === "Android" ? { os: "Android" } : {};

    const allFoldables = await queryFoldables(priceFilter, osFilter);

    // ── Zero foldables in this budget tier ──────────────────────────────
    if (!allFoldables.length) {
      return {
        phones: [], noFoldableInBudget: true,
        cameraUnavailable: false, availableCameras: "", recommendedMessage: "",
      };
    }

    // ── Foldables found — check camera count compatibility ──────────────
    const camCounts = availableCameraCounts(allFoldables);

    if (preferredCamCount !== null && !camCounts.includes(preferredCamCount)) {
      // Requested camera count not available — return best foldables anyway
      // with an explanatory message
      return {
        phones:             pickTopRandom(allFoldables, 2, scoreFn),
        noFoldableInBudget: false,
        cameraUnavailable:  true,
        availableCameras:   formatCameraList(camCounts),
        recommendedMessage: `Foldable/Flip phones in the ${budget} range only come with ${formatCameraList(camCounts)} camera setups. Here are the best available options.`,
      };
    }

    // ── Camera count OK or no preference ────────────────────────────────
    const pool = preferredCamCount
      ? allFoldables.filter(p => p.cameraCount === preferredCamCount)
      : allFoldables;

    return {
      phones:             pickTopRandom(pool, 2, scoreFn),
      noFoldableInBudget: false,
      cameraUnavailable:  false,
      availableCameras:   "",
      recommendedMessage: "",
    };
  }

  // ═══════════════════════════════════════════════════════════════════════
  // CASE 2 — NO OS PREFERENCE → 1 Apple + 1 Samsung
  // ═══════════════════════════════════════════════════════════════════════
  if (noOsPref) {
    const baseQuery = {
      isAvailable: true,
      price: priceFilter,
      // Exclude foldables from standard no-pref results
      name: { $not: FOLDABLE_NAME_REGEX },
    };

    const buildPool = async (brand) => {
      let pool = await Phone.find({ ...baseQuery, brand }).lean();
      if (preferredCamCount) {
        const filtered = pool.filter(p => p.cameraCount === preferredCamCount);
        if (filtered.length) return filtered;
      }
      return pool;
    };

    const [applePool, samsungPool] = await Promise.all([
      buildPool("Apple"),
      buildPool("Samsung"),
    ]);

    const result = [
      ...pickTopRandom(applePool,   1, scoreFn),
      ...pickTopRandom(samsungPool, 1, scoreFn),
    ].slice(0, 2);

    return {
      phones: result, noFoldableInBudget: false,
      cameraUnavailable: false, availableCameras: "", recommendedMessage: "",
    };
  }

  // ═══════════════════════════════════════════════════════════════════════
  // CASE 3 — SPECIFIC OS (iOS or Android)
  // ═══════════════════════════════════════════════════════════════════════
  const query = {
    isAvailable: true,
    price: priceFilter,
    os,
    // Exclude foldables from standard results (they have their own case)
    name: { $not: FOLDABLE_NAME_REGEX },
  };

  let pool = await Phone.find(query).lean();

  // Apply camera count filter if pool supports it
  if (preferredCamCount) {
    const filtered = pool.filter(p => p.cameraCount === preferredCamCount);
    if (filtered.length) pool = filtered;
  }

  // Last resort — budget only
  if (!pool.length) {
    pool = await Phone.find({ isAvailable: true, price: priceFilter }).lean();
  }

  return {
    phones:             pickTopRandom(pool, 2, scoreFn),
    noFoldableInBudget: false,
    cameraUnavailable:  false,
    availableCameras:   "",
    recommendedMessage: "",
  };
};