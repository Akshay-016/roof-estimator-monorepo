import express from "express";
import {
  getAdminConfig,
  updateConfig,
  getLeads,
} from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/config", protect, getAdminConfig);
router.put("/config", protect, updateConfig);
router.get("/leads", protect, getLeads);

export default router;