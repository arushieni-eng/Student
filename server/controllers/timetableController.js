import Timetable from "../models/timetable.js";
import Class from "../models/class.js";

const DAYS = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

/* GET all timetables */
export const getTimetables = async (req, res) => {
  try {
    const timetables = await Timetable.find().populate("class","name section grade").sort({ className:1 });
    res.json({ success:true, data:timetables });
  } catch (err) { res.status(500).json({ message:err.message }); }
};

/* GET single timetable by class ID */
export const getTimetableByClass = async (req, res) => {
  try {
    const { classId } = req.params;
    const { academicYear } = req.query;
    const filter = { class: classId };
    if (academicYear) filter.academicYear = academicYear;
    let timetable = await Timetable.findOne(filter).populate("class","name section grade");
    if (!timetable) return res.status(404).json({ message:"No timetable found for this class" });
    res.json({ success:true, data:timetable });
  } catch (err) { res.status(500).json({ message:err.message }); }
};

/* CREATE or UPDATE timetable */
export const saveTimetable = async (req, res) => {
  try {
    const { classId, academicYear, days } = req.body;
    if (!classId) return res.status(400).json({ message:"classId is required" });

    const cls = await Class.findById(classId);
    if (!cls) return res.status(404).json({ message:"Class not found" });

    const year = academicYear || `${new Date().getFullYear()}-${new Date().getFullYear()+1}`;

    const timetable = await Timetable.findOneAndUpdate(
      { class: classId, academicYear: year },
      {
        class:        classId,
        className:    `${cls.name} - ${cls.section}`,
        academicYear: year,
        days:         days || [],
        createdBy:    req.user._id,
      },
      { new:true, upsert:true }
    );

    res.json({ success:true, message:"Timetable saved", data:timetable });
  } catch (err) { res.status(500).json({ message:err.message }); }
};

/* DELETE timetable */
export const deleteTimetable = async (req, res) => {
  try {
    await Timetable.findByIdAndDelete(req.params.id);
    res.json({ success:true, message:"Timetable deleted" });
  } catch (err) { res.status(500).json({ message:err.message }); }
};