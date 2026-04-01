import express from "express";
import {
  getAdminDashboard,
  getTeacherDashboard,
  getStudentDashboard,
} from "../controllers/dashboardController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

/* Role guard for teacher & student (since you don't have authorizeRoles) */
const teacherOnly = (req, res, next) => {
  if (req.user?.role !== "teacher")
    return res.status(403).json({ message: "Teacher access only" });
  next();
};
const studentOnly = (req, res, next) => {
  if (req.user?.role !== "student")
    return res.status(403).json({ message: "Student access only" });
  next();
};

const router = express.Router();

router.get("/admin",   protect, adminOnly,   getAdminDashboard);
router.get("/teacher", protect, teacherOnly, getTeacherDashboard);
router.get("/student", protect, studentOnly, getStudentDashboard);

export default router;