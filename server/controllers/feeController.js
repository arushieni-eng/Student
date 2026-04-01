import Fee from "../models/fee.js";
import Student from "../models/student.js";

const genReceipt = () => "RCP" + Date.now().toString().slice(-7);

/* ── GET all fees (admin) ── */
export const getFees = async (req, res) => {
  try {
    const { studentId, status } = req.query;
    const filter = {};
    if (studentId) filter.student = studentId;
    if (status)    filter.status  = status;

    const fees = await Fee.find(filter)
      .populate({ path: "student", select: "name email studentId rollNumber className photo" })
      .populate({ path: "createdBy", select: "name" })
      .sort({ dueDate: -1 });

    res.json({ success: true, data: fees });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── CREATE fee record ── */
export const createFee = async (req, res) => {
  try {
    const { student, title, amount, dueDate, note } = req.body;
    if (!student || !title || !amount || !dueDate)
      return res.status(400).json({ message: "student, title, amount and dueDate are required" });

    // Auto mark overdue
    const status = new Date(dueDate) < new Date() ? "overdue" : "pending";

    const fee = await Fee.create({
      student, title, amount, dueDate, note,
      status, createdBy: req.user?._id,
    });

    const populated = await fee.populate({ path: "student", select: "name email studentId rollNumber className photo" });
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── MARK fee as paid ── */
export const markFeePaid = async (req, res) => {
  try {
    const { method } = req.body;
    const fee = await Fee.findByIdAndUpdate(
      req.params.id,
      { status: "paid", paidDate: new Date(), method: method || "cash", receiptNo: genReceipt() },
      { returnDocument: 'after' }
    ).populate({ path: "student", select: "name email studentId rollNumber className photo" });

    if (!fee) return res.status(404).json({ message: "Fee not found" });
    res.json({ success: true, data: fee });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── UPDATE fee ── */
export const updateFee = async (req, res) => {
  try {
    const fee = await Fee.findByIdAndUpdate(req.params.id, req.body, { returnDocument: 'after' })
      .populate({ path: "student", select: "name email studentId rollNumber className photo" });
    if (!fee) return res.status(404).json({ message: "Fee not found" });
    res.json({ success: true, data: fee });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── DELETE fee ── */
export const deleteFee = async (req, res) => {
  try {
    await Fee.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── STATS for dashboard ── */
export const getFeeStats = async (req, res) => {
  try {
    const [allFees] = await Promise.all([Fee.find()]);

    // Auto-update overdue
    const now = new Date();
    await Fee.updateMany(
      { status: "pending", dueDate: { $lt: now } },
      { $set: { status: "overdue" } }
    );

    const total    = allFees.reduce((s, f) => s + f.amount, 0);
    const paid     = allFees.filter(f => f.status === "paid").reduce((s, f) => s + f.amount, 0);
    const pending  = allFees.filter(f => f.status === "pending").reduce((s, f) => s + f.amount, 0);
    const overdue  = allFees.filter(f => f.status === "overdue").reduce((s, f) => s + f.amount, 0);
    const paidCount    = allFees.filter(f => f.status === "paid").length;
    const pendingCount = allFees.filter(f => f.status === "pending").length;
    const overdueCount = allFees.filter(f => f.status === "overdue").length;

    res.json({
      success: true,
      data: { total, paid, pending, overdue, paidCount, pendingCount, overdueCount, totalCount: allFees.length }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── Student's own fees ── */
export const getMyFees = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const fees = await Fee.find({ student: student._id }).sort({ dueDate: -1 });
    res.json({ success: true, data: fees });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};