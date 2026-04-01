import mongoose from "mongoose";

const marksSchema = new mongoose.Schema(
  {
    student:       { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    subject:       { type: mongoose.Schema.Types.ObjectId, ref: "Subject", required: true },
    class:         { type: mongoose.Schema.Types.ObjectId, ref: "Class",   required: true },
    examType:      { type: String, enum: ["midterm", "final", "quiz", "assignment"], default: "midterm" },
    marksObtained: { type: Number, required: true },
    maxMarks:      { type: Number, required: true, default: 100 },
    passingMarks:  { type: Number, default: 35 },
    examDate:      { type: Date,   default: Date.now },
    grade:         { type: String },
    markedBy:      { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// Auto-calculate grade before saving
marksSchema.pre("save", function (next) {
  const pct = (this.marksObtained / this.maxMarks) * 100;
  if      (pct >= 90) this.grade = "A+";
  else if (pct >= 80) this.grade = "A";
  else if (pct >= 70) this.grade = "B+";
  else if (pct >= 60) this.grade = "B";
  else if (pct >= 50) this.grade = "C+";
  else if (pct >= 40) this.grade = "C";
  else if (pct >= 35) this.grade = "D";
  else                this.grade = "F";
  next();
});

export default mongoose.model("Marks", marksSchema);