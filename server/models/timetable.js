import mongoose from "mongoose";

const periodSchema = new mongoose.Schema({
  periodNumber: { type: Number, required: true },
  startTime:    { type: String, required: true }, // e.g. "08:00"
  endTime:      { type: String, required: true }, // e.g. "08:45"
  subject:      { type: String, default: "" },
  teacher:      { type: String, default: "" },
  room:         { type: String, default: "" },
});

const daySchema = new mongoose.Schema({
  day:     { type: String, required: true }, // Monday, Tuesday...
  periods: { type: [periodSchema], default: [] },
});

const timetableSchema = new mongoose.Schema(
  {
    class:       { type: mongoose.Schema.Types.ObjectId, ref: "Class", required: true },
    className:   { type: String, required: true }, // denormalized for easy display
    academicYear:{ type: String, default: () => `${new Date().getFullYear()}-${new Date().getFullYear()+1}` },
    days:        { type: [daySchema], default: [] },
    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// One timetable per class per academic year
timetableSchema.index({ class: 1, academicYear: 1 }, { unique: true });

export default mongoose.model("Timetable", timetableSchema);