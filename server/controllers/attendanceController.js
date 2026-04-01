import Attendance from "../models/attendance.js";
import Student from "../models/student.js";

/* ── helpers ── */
const dayRange = (dateStr) => {
  const d = new Date(dateStr);
  return {
    start: new Date(new Date(d).setHours(0, 0, 0, 0)),
    end:   new Date(new Date(d).setHours(23, 59, 59, 999)),
  };
};

/* ── GET attendance (admin read-only + teacher) ── */
export const getAttendance = async (req, res) => {
  try {
    const { date, studentId, classId, className, startDate, endDate } = req.query;
    const filter = {};

    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate   + "T23:59:59.999Z"),
      };
    } else if (date) {
      filter.date = {
        $gte: new Date(date + "T00:00:00.000Z"),
        $lte: new Date(date + "T23:59:59.999Z"),
      };
    }

    if (studentId) filter.student = studentId;
    if (classId)   filter.class   = classId;

    let records = await Attendance.find(filter)
      .populate({ path: "student", select: "name email studentId rollNumber className photo" })
      .populate({ path: "markedBy", select: "name" })
      .sort({ date: -1 })
      .limit(1000);

    if (className) {
      records = records.filter(r => r.student?.className === className);
    }

    res.json({ success: true, data: records });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── GET summary (today stats) ── */
export const getAttendanceSummary = async (req, res) => {
  try {
    const today = new Date();
    const { start, end } = dayRange(today.toISOString().slice(0, 10));

    const [present, absent, late, total] = await Promise.all([
      Attendance.countDocuments({ date: { $gte: start, $lte: end }, status: "present" }),
      Attendance.countDocuments({ date: { $gte: start, $lte: end }, status: "absent"  }),
      Attendance.countDocuments({ date: { $gte: start, $lte: end }, status: "late"    }),
      Student.countDocuments(),
    ]);

    res.json({ success: true, data: { present, absent, late, total, date: today } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── GET per-student stats ── */
export const getStudentAttendanceStats = async (req, res) => {
  try {
    const { studentId, startDate, endDate, className } = req.query;
    const filter = {};

    if (studentId) filter.student = studentId;
    if (startDate && endDate) {
      filter.date = {
        $gte: new Date(new Date(startDate).setHours(0, 0, 0, 0)),
        $lte: new Date(new Date(endDate).setHours(23, 59, 59, 999)),
      };
    }

    let records = await Attendance.find(filter)
      .populate({ path: "student", select: "name studentId rollNumber className photo" })
      .sort({ date: -1 })
      .limit(5000);

    if (className) {
      records = records.filter(r => r.student?.className === className);
    }

    const studentMap = {};
    records.forEach(r => {
      const sid = r.student?._id?.toString();
      if (!sid) return;
      if (!studentMap[sid]) {
        studentMap[sid] = { student: r.student, total: 0, present: 0, absent: 0, late: 0 };
      }
      studentMap[sid].total++;
      if (r.status === "present") studentMap[sid].present++;
      else if (r.status === "absent") studentMap[sid].absent++;
      else if (r.status === "late") studentMap[sid].late++;
    });

    const stats = Object.values(studentMap).map(s => ({
      ...s,
      percentage: s.total > 0 ? Math.round(((s.present + s.late) / s.total) * 100) : null,
    }));

    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── BULK MARK (teacher) ── */
export const markAttendance = async (req, res) => {
  try {
    const { date, records, classId } = req.body;
    if (!date || !records?.length)
      return res.status(400).json({ message: "date and records are required" });

    // Normalize to exact midnight UTC so the unique index on {student, date} always matches
    const normalizedDate = new Date(date + "T00:00:00.000Z");

    const ops = records.map(r => ({
      updateOne: {
        filter: { student: r.studentId, date: normalizedDate },
        update: {
          $set: {
            student:  r.studentId,
            class:    classId || r.classId || null,
            date:     normalizedDate,
            status:   r.status || "present",
            note:     r.note   || "",
            markedBy: req.user?._id,
          },
        },
        upsert: true,
      },
    }));

    const result = await Attendance.bulkWrite(ops, { ordered: false });
    res.json({ 
      success: true, 
      message: `Attendance saved for ${records.length} students`,
      matched: result.matchedCount,
      upserted: result.upsertedCount,
    });
  } catch (err) {
    // Handle duplicate key errors gracefully (race condition)
    if (err.code === 11000) {
      return res.json({ success: true, message: "Attendance already recorded for some students" });
    }
    res.status(500).json({ message: err.message });
  }
};

/* ── UPDATE single record (teacher) ── */
export const updateAttendance = async (req, res) => {
  try {
    const { status, note } = req.body;
    const record = await Attendance.findByIdAndUpdate(
      req.params.id,
      { $set: { status, note, markedBy: req.user?._id } },
      { new: true }
    ).populate({ path: "student", select: "name studentId rollNumber className photo" });

    if (!record) return res.status(404).json({ message: "Record not found" });
    res.json({ success: true, data: record });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── DELETE single record (teacher + admin) ── */
export const deleteAttendance = async (req, res) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) return res.status(404).json({ message: "Record not found" });
    await Attendance.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* ── Student's own attendance ── */
export const getMyAttendance = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student record not found" });

    const records = await Attendance.find({ student: student._id })
      .sort({ date: -1 })
      .limit(180);

    const total   = records.length;
    const present = records.filter(r => r.status === "present").length;
    const absent  = records.filter(r => r.status === "absent").length;
    const late    = records.filter(r => r.status === "late").length;
    const pct     = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

    res.json({ success: true, data: { records, stats: { total, present, absent, late, pct } } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};