import Class from "../models/class.js";
import Student from "../models/student.js";

function formatClass(c, studentCount = 0) {
  return {
    _id:          c._id,
    name:         c.name,
    section:      c.section,
    grade:        c.grade,
    room:         c.room,
    capacity:     c.capacity,
    studentCount,
    classTeacher: c.classTeacher ? { user: { name: c.classTeacher } } : null,
  };
}

/* CREATE */
export const createClass = async (req, res) => {
  try {
    const { name, section, grade, room, capacity, classTeacher } = req.body;
    const cls = await Class.create({ name, section, grade, room, capacity, classTeacher });
    res.status(201).json({ message: "Class created", data: formatClass(cls) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* READ ALL */
export const getClasses = async (req, res) => {
  try {
    const classes = await Class.find().sort({ grade: 1, section: 1 });
    const result  = await Promise.all(classes.map(async c => {
      const count = await Student.countDocuments({ className: `${c.name} - ${c.section}` });
      return formatClass(c, count);
    }));
    res.json({ data: result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* UPDATE */
export const updateClass = async (req, res) => {
  try {
    const { name, section, grade, room, capacity, classTeacher } = req.body;
    const cls = await Class.findByIdAndUpdate(
      req.params.id,
      { name, section, grade, room, capacity, classTeacher },
      { new: true }
    );
    if (!cls) return res.status(404).json({ message: "Class not found" });
    res.json({ message: "Class updated", data: formatClass(cls) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* DELETE */
export const deleteClass = async (req, res) => {
  try {
    await Class.findByIdAndDelete(req.params.id);
    res.json({ message: "Class deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};