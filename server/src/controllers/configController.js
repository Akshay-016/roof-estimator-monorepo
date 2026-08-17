import Config from "../models/Config.js";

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

    return res.status(200).json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error("Get config error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve configuration",
    });
  }
};