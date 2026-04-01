import Marks from "../models/marks.js";
import Student from "../models/student.js";

const calcGrade = (obtained, max) => {
  const pct = (obtained / max) * 100;
  if (pct >= 90) return "A+"; if (pct >= 80) return "A"; if (pct >= 70) return "B+";
  if (pct >= 60) return "B";  if (pct >= 50) return "C+"; if (pct >= 40) return "C";
  if (pct >= 35) return "D";  return "F";
};

/* BULK UPLOAD */
export const uploadMarks = async (req, res) => {
  try {
    const { classId, subjectId, examType, examDate, maxMarks, records } = req.body;
    if (!classId || !subjectId || !records?.length)
      return res.status(400).json({ message: "classId, subjectId and records are required" });

    const ops = records.map(r => ({
      updateOne: {
        filter: { student: r.studentId, subject: subjectId, class: classId, examType },
        update: {
          $set: {
            student: r.studentId, subject: subjectId, class: classId,
            examType: examType || "midterm",
            marksObtained: parseFloat(r.marksObtained),
            maxMarks: parseFloat(maxMarks) || 100,
            examDate: examDate || new Date(),
            grade: calcGrade(parseFloat(r.marksObtained), parseFloat(maxMarks) || 100),
            markedBy: req.user?._id,
          },
        },
        upsert: true,
      },
    }));

    await Marks.bulkWrite(ops, { ordered: false });
    res.json({ success: true, message: `Marks saved for ${records.length} students` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* GET marks with optional date range */
export const getMarks = async (req, res) => {
  try {
    const { classId, subjectId, examType, studentId, startDate, endDate } = req.query;
    const filter = {};
    if (classId)   filter.class    = classId;
    if (subjectId) filter.subject  = subjectId;
    if (examType)  filter.examType = examType;
    if (studentId) filter.student  = studentId;
    if (startDate && endDate) {
      filter.examDate = {
        $gte: new Date(startDate + "T00:00:00.000Z"),
        $lte: new Date(endDate   + "T23:59:59.999Z"),
      };
    }

    const marks = await Marks.find(filter)
      .populate({ path: "student", select: "name studentId rollNumber className photo" })
      .populate({ path: "subject", select: "name code maxMarks" })
      .populate({ path: "class",   select: "name section grade" })
      .sort({ examDate: -1 });

    res.json({ success: true, data: marks });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* Student's own marks */
export const getMyMarks = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.user._id });
    if (!student) return res.status(404).json({ message: "Student not found" });

    const marks = await Marks.find({ student: student._id })
      .populate({ path: "subject", select: "name code maxMarks" })
      .sort({ examDate: -1 });

    const total      = marks.reduce((s, m) => s + m.marksObtained, 0);
    const maxTotal   = marks.reduce((s, m) => s + m.maxMarks, 0);
    const percentage = maxTotal > 0 ? Math.round((total / maxTotal) * 100) : 0;

    res.json({ success: true, data: marks, summary: { total, maxTotal, percentage } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

/* DELETE */
export const deleteMark = async (req, res) => {
  try {
    await Marks.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};