import Teacher from "../models/teacher.js";
import { uploadImage, deleteImage } from "../config/cloudinary.js";
import { uploadBufferToCloudinary } from "../middleware/uploadMiddleware.js";

function toArr(val) {
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string" && val.trim()) {
    // handle JSON array string from FormData e.g. '["Math","Science"]'
    if (val.trim().startsWith("[")) {
      try { return JSON.parse(val).filter(Boolean); } catch {}
    }
    return val.split(",").map(s => s.trim()).filter(Boolean);
  }
  return [];
}

function formatTeacher(t) {
  return {
    _id:             t._id,
    teacherId:       t.teacherId || `TCH${String(t._id).slice(-4).toUpperCase()}`,
    qualification:   t.qualification,
    subjects:        t.subjects || [],
    assignedClasses: t.assignedClasses || [],
    specialization:  t.subjects?.[0] || t.specialization || "",
    phone:           t.phone,
    address:         t.address,
    salary:          t.salary,
    photo:           t.photo || null,
    classes:         [],
    user: {
      name:     t.name,
      email:    t.email || "",
      isActive: true,
    },
  };
}

async function resolvePhoto(req) {
  if (req.file?.buffer) return await uploadBufferToCloudinary(req.file.buffer, "school/teachers");
  const { photo } = req.body;
  if (!photo) return undefined;
  if (photo.startsWith("data:image/")) return await uploadImage(photo, "school/teachers");
  return photo;
}

/* ── Teacher's own profile ── */
export const getMyProfile = async (req, res) => {
  try {
    // First try by user ID link, then fallback to email match
    let teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      teacher = await Teacher.findOne({ email: req.user.email });
      // Auto-link the user to this teacher profile for future lookups
      if (teacher) {
        teacher.user = req.user._id;
        await teacher.save();
      }
    }
    if (!teacher) return res.status(404).json({ message: "Teacher profile not found" });
    res.json({ success: true, data: formatTeacher(teacher) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateMyProfile = async (req, res) => {
  try {
    const { subjects, assignedClasses } = req.body;
    const updateData = {};
    if (subjects)        updateData.subjects        = toArr(subjects);
    if (assignedClasses) updateData.assignedClasses = toArr(assignedClasses);

    // Find teacher by user ID or email
    let existingTeacher = await Teacher.findOne({ user: req.user._id });
    if (!existingTeacher) existingTeacher = await Teacher.findOne({ email: req.user.email });
    if (!existingTeacher) return res.status(404).json({ message: "Teacher profile not found" });

    const newPhoto = await resolvePhoto(req);
    if (newPhoto !== undefined) {
      if (existingTeacher?.photo) await deleteImage(existingTeacher.photo);
      updateData.photo = newPhoto;
    }

    // Auto-link user ID if not linked
    updateData.user = req.user._id;

    const teacher = await Teacher.findByIdAndUpdate(
      existingTeacher._id,
      updateData,
      { new: true }
    );
    if (!teacher) return res.status(404).json({ message: "Teacher profile not found" });
    res.json({ success: true, data: formatTeacher(teacher) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── Admin CRUD ── */
export const createTeacher = async (req, res) => {
  try {
    const { userId, name, email, phone, qualification, subjects, specialization, assignedClasses, address, salary } = req.body;
    const photo = await resolvePhoto(req);
    const teacher = await Teacher.create({
      user:      userId || null,
      teacherId: "TCH" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 100),
      name, email, phone, qualification,
      subjects:        toArr(subjects || specialization),
      assignedClasses: toArr(assignedClasses),
      address, salary, photo,
    });
    res.status(201).json({ message: "Teacher created", data: formatTeacher(teacher) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find().sort({ createdAt: -1 });
    res.json({ data: teachers.map(formatTeacher) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTeacher = async (req, res) => {
  try {
    const { name, email, phone, qualification, subjects, specialization, assignedClasses, address, salary } = req.body;
    const updateData = { name, email, phone, qualification, subjects: toArr(subjects || specialization), assignedClasses: toArr(assignedClasses), address, salary };
    const newPhoto = await resolvePhoto(req);
    if (newPhoto !== undefined) {
      const existing = await Teacher.findById(req.params.id).select("photo");
      if (existing?.photo) await deleteImage(existing.photo);
      updateData.photo = newPhoto;
    }
    const teacher = await Teacher.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!teacher) return res.status(404).json({ message: "Teacher not found" });
    res.json({ message: "Teacher updated", data: formatTeacher(teacher) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id).select("photo");
    if (teacher?.photo) await deleteImage(teacher.photo);
    await Teacher.findByIdAndDelete(req.params.id);
    res.json({ message: "Teacher deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};