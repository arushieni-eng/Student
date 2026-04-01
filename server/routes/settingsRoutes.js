import express from "express";
import { getSettings, getSetting, getPublicSettings, updateSetting, updateBulkSettings } from "../controllers/settingsController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/public",    protect, getPublicSettings);   // all roles
router.get("/",          protect, adminOnly, getSettings);
router.get("/:key",      protect, adminOnly, getSetting);
router.put("/bulk",      protect, adminOnly, updateBulkSettings);
router.put("/:key",      protect, adminOnly, updateSetting);

export default router;