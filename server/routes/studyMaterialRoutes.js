import express from "express";
import multer from "multer";
import { getMaterials, uploadMaterial, deleteMaterial } from "../controllers/studyMaterialController.js";
import { protect, adminOrTeacher } from "../middleware/authMiddleware.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 }, // 20MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      'application/pdf',
      'image/jpeg','image/png','image/webp','image/gif',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("File type not supported"), false);
  },
});

const router = express.Router();

router.get("/",       protect, getMaterials);
router.post("/",      protect, adminOrTeacher, upload.single("file"), uploadMaterial);
router.delete("/:id", protect, adminOrTeacher, deleteMaterial);

export default router;