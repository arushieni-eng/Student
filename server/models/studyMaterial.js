import mongoose from "mongoose";

const studyMaterialSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true },
    description: { type: String, default: "" },
    subject:     { type: String, required: true },
    className:   { type: String, required: true }, // which class this is for
    fileUrl:     { type: String, required: true }, // Cloudinary URL
    fileName:    { type: String, required: true }, // original file name
    fileType:    { type: String, required: true }, // pdf, image, doc, etc.
    fileSize:    { type: Number, default: 0 },     // bytes
    publicId:    { type: String, default: "" },    // Cloudinary public_id for deletion
    uploadedBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    teacherName: { type: String, default: "" },
    tags:        { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("StudyMaterial", studyMaterialSchema);