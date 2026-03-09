import express from "express";
import Phone from "../models/Phone.js";

const router = express.Router();

// GET /api/phones — list all available phones (with optional filters)
router.get("/", async (req, res) => {
  try {
    const { os, brand, minPrice, maxPrice, condition } = req.query;
    const filter = { isAvailable: true };

    if (os)       filter.os = os;
    if (brand)    filter.brand = brand;
    if (condition) filter.condition = condition;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const phones = await Phone.find(filter).sort({ price: 1 });
    res.json(phones);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/phones — add a single phone (admin)
router.post("/", async (req, res) => {
  try {
    const phone = await Phone.create(req.body);
    res.status(201).json(phone);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/phones/:id — update a phone (e.g. toggle availability or update price)
router.patch("/:id", async (req, res) => {
  try {
    const phone = await Phone.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!phone) return res.status(404).json({ error: "Phone not found" });
    res.json(phone);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/phones/:id — remove a phone
router.delete("/:id", async (req, res) => {
  try {
    await Phone.findByIdAndDelete(req.params.id);
    res.json({ message: "Phone deleted" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;