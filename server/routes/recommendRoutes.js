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

    const {
      phones,
      noFoldableInBudget,
      cameraUnavailable,
      availableCameras,
      recommendedMessage,
    } = await recommendPhones(answers);

    const decision = await Decision.create({
      answers,
      recommendations: phones.map((p) => p._id),
    });

    return res.json({
      recommendations:    phones,
      decisionId:         decision._id,
      noFoldableInBudget,
      cameraUnavailable,
      availableCameras,
      recommendedMessage,
    });
  } catch (err) {
    console.error("Recommendation error:", err);
    res.status(500).json({ error: "Failed to generate recommendation" });
  }
});

export default router;