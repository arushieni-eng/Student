import Subject from "../models/subject.js";

function formatSubject(s) {
  // support both old string and new array
  const names = Array.isArray(s.teacherName)
    ? s.teacherName
    : s.teacherName ? [s.teacherName] : [];
  return {
    _id:          s._id,
    name:         s.name,
    code:         s.code,
    description:  s.description,
    maxMarks:     s.maxMarks,
    passingMarks: s.passingMarks,
    class:        s.className ? { name: s.className, section: '' } : null,
    teacher:      names.length ? { user: { name: names[0] } } : null, // legacy compat
    teachers:     names,   // new field — array of names
  };
}

export const createSubject = async (req, res) => {
  try {
    const { name, code, description, className, teacherName, maxMarks, passingMarks } = req.body;
    const exists = await Subject.findOne({ code: code?.toUpperCase() });
    if (exists) return res.status(400).json({ message: "Subject code already exists" });
    // accept array or comma-separated string
    const teachers = Array.isArray(teacherName)
      ? teacherName.filter(Boolean)
      : teacherName ? teacherName.split(',').map(t=>t.trim()).filter(Boolean) : [];
    const subject = await Subject.create({ name, code, description, className, teacherName: teachers, maxMarks, passingMarks });
    res.status(201).json({ message: "Subject created", data: formatSubject(subject) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getSubjects = async (req, res) => {
  try {
    const subjects = await Subject.find().sort({ name: 1 });
    res.json({ data: subjects.map(formatSubject) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSubject = async (req, res) => {
  try {
    const { name, code, description, className, teacherName, maxMarks, passingMarks } = req.body;
    const teachers = Array.isArray(teacherName)
      ? teacherName.filter(Boolean)
      : teacherName ? teacherName.split(',').map(t=>t.trim()).filter(Boolean) : [];
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { name, code, description, className, teacherName: teachers, maxMarks, passingMarks },
      { new: true }
    );
    if (!subject) return res.status(404).json({ message: "Subject not found" });
    res.json({ message: "Subject updated", data: formatSubject(subject) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteSubject = async (req, res) => {
  try {
    await Subject.findByIdAndDelete(req.params.id);
    res.json({ message: "Subject deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};