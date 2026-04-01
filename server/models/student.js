import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    // Link to login account (null = admission-only, no login yet)
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },

    // Identity
    studentId:    { type: String, unique: true, sparse: true },
    name:         { type: String, required: true },
    email:        { type: String },
    phone:        { type: String },
    gender:       { type: String, enum: ["male", "female", "other", ""] },
    dateOfBirth:  { type: Date },
    bloodGroup:   { type: String },

    // Academic
    className:    { type: String },
    rollNumber:   { type: String },

    // Family / Contact
    address:      { type: String },
    parentName:   { type: String },
    parentPhone:  { type: String },

    admissionDate: { type: Date, default: Date.now },
    photo:         { type: String }, // base64 or URL
  },
  { timestamps: true }
);

export default mongoose.model("Student", studentSchema);