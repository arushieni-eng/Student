import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    student:   { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    class:     { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
    date:      { type: Date, required: true },
    status:    { type: String, enum: ["present", "absent", "late"], default: "present" },
    markedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    note:      { type: String },
  },
  { timestamps: true }
);

// One record per student per day
attendanceSchema.index({ student: 1, date: 1 }, { unique: true });

export default mongoose.model("Attendance", attendanceSchema);