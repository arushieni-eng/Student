import mongoose from "mongoose";

const systemSettingsSchema = new mongoose.Schema(
  {
    key:         { type: String, required: true, unique: true },
    value:       { type: mongoose.Schema.Types.Mixed, required: true },
    category:    { type: String, required: true }, // academic | grading | notifications | permissions | appearance
    label:       { type: String, required: true },
    description: { type: String, default: "" },
    type:        { type: String, enum: ["string","number","boolean","object","array"], default: "string" },
    updatedBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("SystemSettings", systemSettingsSchema);