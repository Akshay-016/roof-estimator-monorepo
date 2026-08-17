import Config from "../models/Config.js";
import Lead from "../models/Lead.js";

export const getAdminConfig = async (req, res) => {
  try {
    const currentConfig = await Config.findOne().sort({
      config_version: -1,
    });

    if (!currentConfig) {
      return res.status(404).json({
        success: false,
        message: "Configuration not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: currentConfig,
    });
  } catch (error) {
    console.error("Get admin config error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch configuration",
    });
  }
};

export const updateConfig = async (req, res) => {
  try {
    const currentConfig = await Config.findOne().sort({
      config_version: -1,
    });

    if (!currentConfig) {
      return res.status(404).json({
        success: false,
        message: "Configuration not found",
      });
    }

    const { business, questions, modifiers } = req.body;

    if (business !== undefined) {
      currentConfig.business = business;
    }

    if (questions !== undefined) {
      currentConfig.questions = questions;
    }

    if (modifiers !== undefined) {
      currentConfig.modifiers = modifiers;
    }

    currentConfig.config_version += 1;

    const updatedConfig = await currentConfig.save();

    return res.status(200).json({
      success: true,
      message: "Configuration updated successfully",
      data: updatedConfig,
    });
  } catch (error) {
    console.error("Update config error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update configuration",
    });
  }
};

export const getLeads = async (req, res) => {
  try {
    const leads = await Lead.find()
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: leads.length,
      data: leads,
    });
  } catch (error) {
    console.error("Get leads error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch leads",
    });
  }
};