import User from "../models/User.js";
import Student from "../models/student.js";
import Teacher from "../models/teacher.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const genStudentId = () => "STU" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 100);
const genTeacherId = () => "TCH" + Date.now().toString().slice(-6) + Math.floor(Math.random() * 100);

// ── REGISTER ──────────────────────────────────────────────────────────────────
export const register = async (req, res) => {
  try {
    const { name, email, password, role = "student" } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Name, email and password are required" });

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    // Determine if this registration is done by an admin
    const isAdmin = req.user?.role === "admin";

    const user = await User.create({
      name, email,
      password: hashedPassword,
      role,
      plainPassword: isAdmin ? password : "",  // only store if admin created
      createdByAdmin: isAdmin,
    });

    // Auto-create the role profile so it appears on the dashboard immediately
    let profile = null;

    if (role === "student") {
      profile = await Student.create({
        user:      user._id,
        studentId: genStudentId(),
        name,
        email,
      });
    }

    if (role === "teacher") {
      profile = await Teacher.create({
        user:      user._id,
        teacherId: genTeacherId(),
        name,
        email,
      });
    }

    res.status(201).json({
      message: "User registered successfully",
      data: {
        user:    { _id: user._id, name: user.name, email: user.email, role: user.role },
        profile,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ── GET ALL USERS (admin only — includes plain passwords) ─────────────────────
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ createdByAdmin: true })
      .select("name email role plainPassword createdAt")
      .sort({ createdAt: -1 });
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── DELETE USER (admin only) ──────────────────────────────────────────────────
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Delete associated profile
    if (user.role === "student") await Student.deleteOne({ user: user._id });
    if (user.role === "teacher") await Teacher.deleteOne({ user: user._id });

    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── LOGIN ─────────────────────────────────────────────────────────────────────
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Attach profile so frontend can redirect to right dashboard
    let profile = null;
    if (user.role === "student")
      profile = await Student.findOne({ user: user._id }).select("-__v");
    if (user.role === "teacher")
      profile = await Teacher.findOne({ user: user._id }).select("-__v");

    res.json({
      token,
      user:    { id: user._id, name: user.name, email: user.email, role: user.role },
      profile,
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ── GET ME (used by AuthContext on page refresh) ──────────────────────────────
export const getMe = async (req, res) => {
  try {
    const user = req.user; // set by protect middleware

    let profile = null;
    if (user.role === "student")
      profile = await Student.findOne({ user: user._id }).select("-__v");
    if (user.role === "teacher")
      profile = await Teacher.findOne({ user: user._id }).select("-__v");

    res.json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
      profile,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── UPDATE PROFILE ────────────────────────────────────────────────────────────
export const updateProfile = async (req, res) => {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (email && email !== user.email) {
      const exists = await User.findOne({ email });
      if (exists) return res.status(400).json({ message: "Email already in use" });
    }

    if (name)  user.name  = name;
    if (email) user.email = email;
    await user.save();

    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ── CHANGE PASSWORD ───────────────────────────────────────────────────────────
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword)
      return res.status(400).json({ message: "Both fields required" });
    if (newPassword.length < 6)
      return res.status(400).json({ message: "New password must be at least 6 characters" });

    const user = await User.findById(req.user._id);
    const match = await bcrypt.compare(currentPassword, user.password);
    if (!match) return res.status(400).json({ message: "Current password is incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};