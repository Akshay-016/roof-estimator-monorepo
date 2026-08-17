import Config from "../models/Config.js";
import Lead from "../models/Lead.js";
import { calculateEstimate } from "../services/estimateService.js";

// Get current public configuration
export const getActiveConfig = async (req, res) => {
  try {
    const config = await Config.findOne().sort({
      config_version: -1,
    });

    if (!config) {
      return res.status(404).json({
        success: false,
        message: "Configuration not found",
      });
    }

    const activeQuestions = config.questions.filter(
      (question) => question.active === true
    );

    return res.status(200).json({
      success: true,
      data: {
        config_version: config.config_version,
        business: config.business,
        questions: activeQuestions,
      },
    });
  } catch (error) {
    console.error("Configuration fetch error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch configuration",
    });
  }
};

// Create estimate
export const createEstimate = async (req, res) => {
  try {
    const { name, phone, email, answers } = req.body;

    // Validate request data
    if (!answers) {
      return res.status(400).json({
        success: false,
        message: "Answers are required",
      });
    }

    if (!name || !phone || !email) {
      return res.status(400).json({
        success: false,
        message: "Name, phone, and email are required",
      });
    }

    // Fetch latest configuration
    const config = await Config.findOne().sort({
      config_version: -1,
    });

    if (!config) {
      return res.status(500).json({
        success: false,
        message: "No configuration found",
      });
    }

    // Get active questions
    const activeQuestions = config.questions.filter(
      (question) => question.active === true
    );

    // Validate all active required questions
    for (const question of activeQuestions) {
      const answer = answers[question.key];

      if (
        question.required &&
        (answer === undefined ||
          answer === null ||
          String(answer).trim() === "")
      ) {
        return res.status(400).json({
          success: false,
          message: `${question.label} is required`,
        });
      }

      // Validate number questions
      if (question.type === "number" && answer !== undefined) {
        const numericAnswer = Number(answer);

        if (!Number.isFinite(numericAnswer)) {
          return res.status(400).json({
            success: false,
            message: `${question.label} must be a valid number`,
          });
        }

        if (
          question.min !== undefined &&
          numericAnswer < question.min
        ) {
          return res.status(400).json({
            success: false,
            message: `${question.label} must be at least ${question.min}`,
          });
        }

        if (
          question.max !== undefined &&
          numericAnswer > question.max
        ) {
          return res.status(400).json({
            success: false,
            message: `${question.label} must not exceed ${question.max}`,
          });
        }
      }

      // Validate select questions
      if (question.type === "select" && answer !== undefined) {
        const validOption = question.options.some(
          (option) => String(option.value) === String(answer)
        );

        if (!validOption) {
          return res.status(400).json({
            success: false,
            message: `Invalid selection for ${question.label}`,
          });
        }
      }
    }

    // Calculate estimate using backend calculation engine
    const estimate = calculateEstimate(config, answers);

    // Save lead
    const lead = await Lead.create({
      name,
      phone,
      email,
      answers,
      estimate_low: estimate.estimate_low,
      estimate_high: estimate.estimate_high,
      config_version: config.config_version,
    });

    return res.status(201).json({
      success: true,
      message: "Estimate calculated successfully",
      data: {
        estimate_low: estimate.estimate_low,
        estimate_high: estimate.estimate_high,
        config_version: config.config_version,
        lead_id: lead._id,
      },
    });
  } catch (error) {
    console.error("Estimate creation error:", error.message);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to calculate estimate",
    });
  }
};