import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
  {
    title:       { type: String, required: true },
    message:     { type: String, required: true },
    type:        { type: String, enum: ["info","warning","success","urgent"], default: "info" },
    targetType:  { type: String, enum: ["all","class","teachers","students"], default: "all" },
    targetClass: { type: String, default: "" },
    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    creatorName: { type: String, default: "" },
    expiresAt:   { type: Date, default: null },
    pinned:      { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("Announcement", announcementSchema);