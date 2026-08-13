/**
 * adminRoutes.js
 * All routes are protected by the adminAuth middleware.
 *
 * GET    /api/admin/phones            — list all phones (incl. unavailable), with filters + pagination
 * GET    /api/admin/phones/:id        — get single phone
 * POST   /api/admin/phones            — add new phone
 * PUT    /api/admin/phones/:id        — full update
 * PATCH  /api/admin/phones/:id        — partial update (price, availability, scores…)
 * DELETE /api/admin/phones/:id        — hard delete
 * PATCH  /api/admin/phones/:id/toggle — toggle isAvailable on/off
 * GET    /api/admin/stats             — dashboard summary stats
 * POST   /api/admin/login             — exchange password for session token
 */

import express  from "express";
import Phone    from "../models/Phone.js";
import Decision from "../models/Decision.js";
import adminAuth from "../middleware/adminAuth.js";

const router = express.Router();

// ── Login — returns the secret token if password matches ────────────────
// This keeps the ADMIN_SECRET out of the frontend .env
router.post("/login", (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: "Password is required" });
  }
  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(403).json({ error: "Incorrect password" });
  }
  res.json({ token: process.env.ADMIN_SECRET });
});

// ── All routes below require a valid Bearer token ───────────────────────
router.use(adminAuth);

// ── Stats ───────────────────────────────────────────────────────────────
router.get("/stats", async (req, res) => {
  try {
    const [
      total,
      available,
      unavailable,
      totalDecisions,
      byBrand,
      byCondition,
      byOs,
      priceStats,
      recentDecisions,
    ] = await Promise.all([
      Phone.countDocuments(),
      Phone.countDocuments({ isAvailable: true }),
      Phone.countDocuments({ isAvailable: false }),
      Decision.countDocuments(),
      Phone.aggregate([
        { $group: { _id: "$brand", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Phone.aggregate([
        { $group: { _id: "$condition", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Phone.aggregate([
        { $group: { _id: "$os", count: { $sum: 1 } } },
      ]),
      Phone.aggregate([
        {
          $group: {
            _id: null,
            min:  { $min: "$price" },
            max:  { $max: "$price" },
            avg:  { $avg: "$price" },
          },
        },
      ]),
      Decision.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    res.json({
      total,
      available,
      unavailable,
      totalDecisions,
      byBrand,
      byCondition,
      byOs,
      priceStats: priceStats[0] ?? { min: 0, max: 0, avg: 0 },
      recentDecisions,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── List all phones — pagination + filters ──────────────────────────────
router.get("/phones", async (req, res) => {
  try {
    const {
      page       = 1,
      limit      = 20,
      search     = "",
      brand      = "",
      os         = "",
      condition  = "",
      available  = "",
      minPrice   = "",
      maxPrice   = "",
      sortBy     = "createdAt",
      order      = "desc",
    } = req.query;

    const filter = {};
    if (search)    filter.name = { $regex: search, $options: "i" };
    if (brand)     filter.brand = brand;
    if (os)        filter.os = os;
    if (condition) filter.condition = condition;
    if (available !== "") filter.isAvailable = available === "true";
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const sort  = { [sortBy]: order === "asc" ? 1 : -1 };

    const [phones, total] = await Promise.all([
      Phone.find(filter).sort(sort).skip(skip).limit(Number(limit)).lean(),
      Phone.countDocuments(filter),
    ]);

    res.json({
      phones,
      total,
      page:       Number(page),
      totalPages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Get single phone ────────────────────────────────────────────────────
router.get("/phones/:id", async (req, res) => {
  try {
    const phone = await Phone.findById(req.params.id).lean();
    if (!phone) return res.status(404).json({ error: "Phone not found" });
    res.json(phone);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Add new phone ───────────────────────────────────────────────────────
router.post("/phones", async (req, res) => {
  try {
    // Auto-derive isFoldable and cameraCount if not provided
    const body = { ...req.body };
    if (body.isFoldable === undefined) {
      body.isFoldable = /fold|flip/i.test(body.name ?? "");
    }
    if (!body.cameraCount) {
      body.cameraCount = body.isFoldable ? 2 : 2;
    }

    const phone = await Phone.create(body);
    res.status(201).json(phone);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── Full update ─────────────────────────────────────────────────────────
router.put("/phones/:id", async (req, res) => {
  try {
    const phone = await Phone.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true, runValidators: true }
    );
    if (!phone) return res.status(404).json({ error: "Phone not found" });
    res.json(phone);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── Partial update ──────────────────────────────────────────────────────
router.patch("/phones/:id", async (req, res) => {
  try {
    const phone = await Phone.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!phone) return res.status(404).json({ error: "Phone not found" });
    res.json(phone);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── Toggle availability ─────────────────────────────────────────────────
router.patch("/phones/:id/toggle", async (req, res) => {
  try {
    const phone = await Phone.findById(req.params.id);
    if (!phone) return res.status(404).json({ error: "Phone not found" });
    phone.isAvailable = !phone.isAvailable;
    await phone.save();
    res.json({ isAvailable: phone.isAvailable, phone });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── Delete phone ────────────────────────────────────────────────────────
router.delete("/phones/:id", async (req, res) => {
  try {
    const phone = await Phone.findByIdAndDelete(req.params.id);
    if (!phone) return res.status(404).json({ error: "Phone not found" });
    res.json({ message: `"${phone.name}" deleted successfully` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;