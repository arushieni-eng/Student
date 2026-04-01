import mongoose from "mongoose";

const feeSchema = new mongoose.Schema(
  {
    student:     { type: mongoose.Schema.Types.ObjectId, ref: "Student", required: true },
    title:       { type: String, required: true },          // e.g. "Tuition Fee – Term 1"
    amount:      { type: Number, required: true },
    dueDate:     { type: Date, required: true },
    paidDate:    { type: Date },
    status:      { type: String, enum: ["pending", "paid", "overdue"], default: "pending" },
    method:      { type: String, enum: ["cash", "online", "cheque", ""], default: "" },
    receiptNo:   { type: String },
    note:        { type: String },
    createdBy:   { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export default mongoose.model("Fee", feeSchema);
