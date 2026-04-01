import mongoose from "mongoose";

const teacherSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    teacherId:      { type: String, unique: true, sparse: true },
    name:           { type: String, required: true },
    email:          { type: String },
    phone:          { type: String },
    gender:         { type: String, enum: ["male", "female", "other", ""] },
    dateOfBirth:    { type: Date },
    bloodGroup:     { type: String },

    qualification:  { type: String },
    subjects:       { type: [String], default: [] },
    assignedClasses:{ type: [String], default: [] }, // NEW: class names teacher is assigned to
    joiningDate:    { type: Date, default: Date.now },
    salary:         { type: Number },
    photo:          { type: String },

    address:        { type: String },
  },
  { timestamps: true }
);

export default mongoose.model("Teacher", teacherSchema);