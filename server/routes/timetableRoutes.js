import express from "express";
import { getTimetables, getTimetableByClass, saveTimetable, deleteTimetable } from "../controllers/timetableController.js";
import { protect, adminOnly, adminOrTeacher } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/",              protect, adminOrTeacher, getTimetables);
router.get("/:classId",      protect, adminOrTeacher, getTimetableByClass);
router.post("/",             protect, adminOnly,      saveTimetable);
router.delete("/:id",        protect, adminOnly,      deleteTimetable);

export default router;