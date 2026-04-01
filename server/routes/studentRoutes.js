import express from "express";
import { createStudent, getStudents, updateStudent, deleteStudent, getMyProfile } from "../controllers/studentController.js";
import { protect, adminOnly, adminOrTeacher } from "../middleware/authMiddleware.js";
import { studentUploader } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/my-profile", protect, getMyProfile);
router.get("/",       protect, adminOrTeacher, getStudents);
router.post("/",      protect, adminOnly, studentUploader.single("photo"), createStudent);
router.put("/:id",    protect, adminOnly, studentUploader.single("photo"), updateStudent);
router.delete("/:id", protect, adminOnly, deleteStudent);

export default router;