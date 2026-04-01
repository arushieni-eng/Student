import Student from "../models/student.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { uploadImage, deleteImage } from "../config/cloudinary.js";
import { uploadBufferToCloudinary } from "../middleware/uploadMiddleware.js";

const genStudentId = () => "STU" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 100);

function formatStudent(s) {
  return {
    _id:           s._id,
    studentId:     s.studentId || s._id.toString().slice(-6).toUpperCase(),
    rollNumber:    s.rollNumber,
    gender:        s.gender,
    bloodGroup:    s.bloodGroup,
    address:       s.address,
    parentName:    s.parentName,
    parentPhone:   s.parentPhone,
    phone:         s.phone,
    photo:         s.photo || null,
    admissionDate: s.admissionDate || s.createdAt,
    createdAt:     s.createdAt,
    class: s.className ? { name: s.className, section: "", grade: "" } : null,
    user: {
      name:     s.name,
      email:    s.email || "",
      isActive: true,
    },
  };
}

/**
 * Resolve photo to a Cloudinary URL:
 * 1. File uploaded via multer (req.file.buffer) → upload buffer
 * 2. base64 data URI in req.body.photo → upload via uploadImage()
 * 3. Plain URL in req.body.photo → use as-is
 */
async function resolvePhoto(req) {
  if (req.file?.buffer) {
    return await uploadBufferToCloudinary(req.file.buffer, "school/students");
  }
  const { photo } = req.body;
  if (!photo) return undefined;
  if (photo.startsWith("data:image/")) return await uploadImage(photo, "school/students");
  return photo;
}

/* CREATE */
export const createStudent = async (req, res) => {
  try {
    const {
      userId, name, email, password, phone, className, rollNumber,
      parentName, parentPhone, gender, bloodGroup, address, dateOfBirth,
    } = req.body;

    const studentEmail = email?.trim() || `${name.toLowerCase().replace(/\s+/g, ".")}.${Date.now()}@school.local`;
    const studentPassword = password?.trim() || "student123";

    const existing = await User.findOne({ email: studentEmail });
    if (existing) return res.status(400).json({ message: `Email '${studentEmail}' is already registered.` });

    const hashed = await bcrypt.hash(studentPassword, 10);
    const user = await User.create({ name, email: studentEmail, password: hashed, role: "student" });

    const photo = await resolvePhoto(req);

    const student = await Student.create({
      user: user._id,
      studentId: genStudentId(),
      name, email: studentEmail, phone, className, rollNumber,
      parentName, parentPhone, gender, bloodGroup, address, dateOfBirth, photo,
    });

    res.status(201).json({ message: "Student created", data: formatStudent(student) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* READ ALL */
export const getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json({ data: students.map(formatStudent) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* UPDATE */
export const updateStudent = async (req, res) => {
  try {
    const {
      name, email, phone, className, rollNumber,
      parentName, parentPhone, gender, bloodGroup, address,
    } = req.body;

    const updateData = { name, email, phone, className, rollNumber, parentName, parentPhone, gender, bloodGroup, address };

    const newPhoto = await resolvePhoto(req);
    if (newPhoto !== undefined) {
      const existing = await Student.findById(req.params.id).select("photo");
      if (existing?.photo) await deleteImage(existing.photo);
      updateData.photo = newPhoto;
    }

    const student = await Student.findByIdAndUpdate(req.params.id, updateData, { new: true });
    if (!student) return res.status(404).json({ message: "Student not found" });

    res.json({ message: "Student updated", data: formatStudent(student) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* DELETE */
export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select("photo");
    if (student?.photo) await deleteImage(student.photo);
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: "Student deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* GET student's own profile */
export const getMyProfile = async (req, res) => {
  try {
    let student = await Student.findOne({ user: req.user._id });
    if (!student) student = await Student.findOne({ email: req.user.email });
    if (!student) return res.status(404).json({ message: 'Profile not found' });
    res.json({ success: true, data: formatStudent(student) });
  } catch (err) { res.status(500).json({ message: err.message }); }
};