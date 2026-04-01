import StudyMaterial from "../models/studyMaterial.js";
import cloudinary from "../config/cloudinary.js";

/* Upload file to Cloudinary as raw resource */
const uploadFileToCloudinary = (buffer, filename, folder) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "auto", // handles pdf, images, docs
        public_id: `${Date.now()}_${filename.replace(/[^a-zA-Z0-9.]/g, '_')}`,
        use_filename: false,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    stream.end(buffer);
  });
};

/* GET all materials (filterable by class/subject) */
export const getMaterials = async (req, res) => {
  try {
    const { className, subject } = req.query;
    const filter = {};
    if (className) filter.className = className;
    if (subject)   filter.subject   = subject;
    const materials = await StudyMaterial.find(filter)
      .populate("uploadedBy", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: materials });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

/* UPLOAD material */
export const uploadMaterial = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    const { title, description, subject, className, tags } = req.body;
    if (!title || !subject || !className)
      return res.status(400).json({ message: "title, subject and className are required" });

    // Upload to Cloudinary
    const result = await uploadFileToCloudinary(
      req.file.buffer,
      req.file.originalname,
      "school/study-materials"
    );

    // Get teacher name
    const Teacher = (await import("../models/teacher.js")).default;
    const teacher = await Teacher.findOne({ user: req.user._id });

    const material = await StudyMaterial.create({
      title,
      description: description || "",
      subject,
      className,
      fileUrl:     result.secure_url,
      fileName:    req.file.originalname,
      fileType:    req.file.mimetype,
      fileSize:    req.file.size,
      publicId:    result.public_id,
      uploadedBy:  req.user._id,
      teacherName: teacher?.name || req.user.name || "",
      tags:        tags ? tags.split(",").map(t => t.trim()).filter(Boolean) : [],
    });

    res.status(201).json({ success: true, message: "Material uploaded", data: material });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

/* DELETE material */
export const deleteMaterial = async (req, res) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) return res.status(404).json({ message: "Material not found" });

    // Delete from Cloudinary
    if (material.publicId) {
      try { await cloudinary.uploader.destroy(material.publicId, { resource_type: "raw" }); } catch {}
      try { await cloudinary.uploader.destroy(material.publicId, { resource_type: "image" }); } catch {}
    }

    await StudyMaterial.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) { res.status(500).json({ message: err.message }); }
};