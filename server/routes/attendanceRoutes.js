import express from "express";
import { protect, adminOnly, adminOrTeacher } from "../middleware/authMiddleware.js";
import {
  getAttendance,
  markAttendance,
  updateAttendance,
  getAttendanceSummary,
  getStudentAttendanceStats,
  getMyAttendance,
  deleteAttendance,
} from "../controllers/attendanceController.js";

const router = express.Router();

// Both admin + teacher can view
router.get("/summary", protect, adminOrTeacher, getAttendanceSummary);
router.get("/stats",   protect, adminOrTeacher, getStudentAttendanceStats);
router.get("/my",      protect, getMyAttendance);
router.get("/",        protect, adminOrTeacher, getAttendance);

// Teacher (and admin) can write
router.post("/",       protect, adminOrTeacher, markAttendance);
router.put("/:id",     protect, adminOrTeacher, updateAttendance);
router.delete("/:id",  protect, adminOrTeacher, deleteAttendance);

export default router;