import express from "express";
import { createClass, getClasses, updateClass, deleteClass } from "../controllers/classController.js";
import { protect, adminOnly, adminOrTeacher } from "../middleware/authMiddleware.js";

const router = express.Router();

// Teachers need to read classes
router.get("/",       protect, adminOrTeacher, getClasses);
router.post("/",      protect, adminOnly, createClass);
router.put("/:id",    protect, adminOnly, updateClass);
router.delete("/:id", protect, adminOnly, deleteClass);

export default router;