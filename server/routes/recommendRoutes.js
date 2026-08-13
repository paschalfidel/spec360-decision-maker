import express from "express";
import { recommendPhones } from "../services/recommendService.js";
import Decision from "../models/Decision.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const answers = req.body;

    if (!answers?.budget) {
      return res.status(400).json({ error: "Missing required field: budget" });
    }

    const result = await recommendPhones(answers);

    // Save decision to database
    const decision = await Decision.create({
      answers,
      recommendations: result.phones.map((p) => p._id),
    });

    // Return response with all necessary flags
    return res.json({
      recommendations: result.phones,
      decisionId: decision._id,
      noFoldableInBudget: result.noFoldableInBudget || false,
      cameraUnavailable: result.cameraUnavailable || false,
      availableCameras: result.availableCameras || "",
      noPhonesInBudget: result.noPhonesInBudget || false,
      closestPrice: result.closestPrice || null,
      budgetRange: result.budgetRange || answers.budget,
      recommendedMessage: result.message || "",
    });
  } catch (err) {
    console.error("Recommendation error:", err);
    res.status(500).json({ error: "Failed to generate recommendation" });
  }
});

export default router;