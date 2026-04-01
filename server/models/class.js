import mongoose from "mongoose";

const classSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true },
    section:      { type: String, required: true },
    grade:        { type: String, required: true },
    room:         { type: String },
    capacity:     { type: Number, default: 40 },
    classTeacher: { type: String }, // teacher name for simplicity
  },
  { timestamps: true }
);

export default mongoose.model("Class", classSchema);
