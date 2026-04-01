import express from "express";
import { createTeacher, getTeachers, updateTeacher, deleteTeacher, getMyProfile, updateMyProfile } from "../controllers/teacherController.js";
import { protect, adminOnly, adminOrTeacher } from "../middleware/authMiddleware.js";
import { teacherUploader } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Teacher's own profile routes
router.get("/me",        protect, getMyProfile);
router.put("/me",        protect, teacherUploader.single("photo"), updateMyProfile);

// Admin routes
router.get("/",          protect, adminOrTeacher, getTeachers);
router.post("/",         protect, adminOnly, teacherUploader.single("photo"), createTeacher);
router.put("/:id",       protect, adminOnly, teacherUploader.single("photo"), updateTeacher);
router.delete("/:id",    protect, adminOnly, deleteTeacher);

export default router;