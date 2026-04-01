import mongoose from "mongoose";

const subjectSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true },
    code:         { type: String, required: true, uppercase: true },
    description:  { type: String },
    className:    { type: String },
    teacherName:  { type: [String], default: [] },
    maxMarks:     { type: Number, default: 100 },
    passingMarks: { type: Number, default: 35 },
  },
  { timestamps: true }
);

export default mongoose.model("Subject", subjectSchema);