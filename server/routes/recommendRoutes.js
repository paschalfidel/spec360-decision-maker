import express from "express";
import { recommendPhones } from "../services/recommendService.js";
import Decision from "../models/Decision.js";

const router = express.Router();

/**
 * POST /api/recommend
 * Body: { budget, os, camera, gaming, battery, storage, formFactor, condition }
 * Returns: { recommendations: [phone, phone], decisionId }
 */
router.post("/", async (req, res) => {
  try {
    const answers = req.body;

    if (!answers || !answers.budget) {
      return res.status(400).json({ error: "Missing required field: budget" });
    }

    // Get top 2 phones from the engine
    const recommendations = await recommendPhones(answers);

    if (!recommendations.length) {
      return res.status(404).json({ error: "No phones found matching your criteria." });
    }

    // Persist the decision for analytics
    const decision = await Decision.create({
      answers,
      recommendations: recommendations.map((p) => p._id),
    });

    res.json({
      recommendations,
      decisionId: decision._id,
    });
  } catch (err) {
    console.error("Recommendation error:", err);
    res.status(500).json({ error: "Failed to generate recommendation" });
  }
});

export default router;