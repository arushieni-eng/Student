import express from "express";
import { createSubject, getSubjects, updateSubject, deleteSubject } from "../controllers/subjectController.js";
import { protect, adminOnly, adminOrTeacher } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/",       protect, adminOrTeacher, getSubjects); // teachers can read
router.post("/",      protect, adminOnly, createSubject);
router.put("/:id",    protect, adminOnly, updateSubject);
router.delete("/:id", protect, adminOnly, deleteSubject);

export default router;