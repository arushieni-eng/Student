import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getFees,
  createFee,
  markFeePaid,
  updateFee,
  deleteFee,
  getFeeStats,
  getMyFees,
} from "../controllers/feeController.js";

const router = express.Router();

router.get("/stats",      protect, adminOnly, getFeeStats);
router.get("/my",         protect, getMyFees);
router.get("/",           protect, adminOnly, getFees);
router.post("/",          protect, adminOnly, createFee);
router.put("/:id/pay",    protect, adminOnly, markFeePaid);
router.put("/:id",        protect, adminOnly, updateFee);
router.delete("/:id",     protect, adminOnly, deleteFee);

export default router;