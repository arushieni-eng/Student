import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bcrypt from "bcryptjs";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";  
import teacherRoutes from "./routes/teacherRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js"; 
import activityRoutes from "./routes/activityRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import feeRoutes from "./routes/feeRoutes.js";
import marksRoutes from "./routes/marksRoutes.js";
import timetableRoutes from "./routes/timetableRoutes.js";
import studyMaterialRoutes from "./routes/studyMaterialRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
import { seedSettings } from "./controllers/settingsController.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import User from "./models/User.js";

dotenv.config();

const app = express();

/* Middlewares */
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/* Routes */
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/dashboard", dashboardRoutes); 
app.use("/api/teachers", teacherRoutes);
app.use("/api/classes", classRoutes); 
app.use("/api/subjects", subjectRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/fees", feeRoutes);
app.use("/api/marks", marksRoutes);
app.use("/api/timetable", timetableRoutes);
app.use("/api/study-materials", studyMaterialRoutes);
app.use("/api/announcements", announcementRoutes);
app.use("/api/settings", settingsRoutes);

/* Health Check Route */
app.get("/", (req, res) => {
  res.send("School ERP Backend Running 🚀");
});

/* Global Error Handler */
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Something went wrong!" });
});

/* Create Default Users */
const createDefaultUsers = async () => {
  const users = [
    { name: "Admin",   email: "admin@gmail.com",   password: "admin123",   role: "admin" },
    { name: "Teacher", email: "teacher@gmail.com", password: "teacher123", role: "teacher" },
    { name: "Student", email: "student@gmail.com", password: "student123", role: "student" },
  ];

  for (const u of users) {
    try {
      const exists = await User.findOne({ email: u.email });
      if (!exists) {
        const hashed = await bcrypt.hash(u.password, 10);
        await User.create({ ...u, password: hashed });
        console.log(`✅ Created ${u.role}: ${u.email}`);
      } else if (u.role === "admin") {
        // Keep admin password always in sync
        const hashed = await bcrypt.hash(u.password, 10);
        await User.findOneAndUpdate({ email: u.email }, { password: hashed });
        console.log(`✅ Admin password refreshed`);
      } else {
        console.log(`ℹ️ ${u.role} already exists`);
      }
    } catch (error) {
      console.error(`Error with ${u.role}:`, error.message);
    }
  }
};

/* Connect DB and Start Server */
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await createDefaultUsers();
    await seedSettings();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error.message);
  }
};

startServer();