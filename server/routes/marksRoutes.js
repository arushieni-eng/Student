import express from "express";
import { uploadMarks, getMarks, getMyMarks, deleteMark } from "../controllers/marksController.js";
import { protect, adminOnly, adminOrTeacher } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/",       protect, adminOrTeacher, uploadMarks);
router.get("/",        protect, adminOrTeacher, getMarks);
router.get("/my",      protect, getMyMarks);
router.delete("/:id",  protect, adminOrTeacher, deleteMark);

export default router;