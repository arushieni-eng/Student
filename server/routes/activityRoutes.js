import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import Student from '../models/student.js';
import Teacher from '../models/teacher.js';
import Class   from '../models/class.js';
import Subject from '../models/subject.js';

const router = express.Router();

const teacherOnly = (req, res, next) => {
  if (req.user?.role !== 'teacher') return res.status(403).json({ message: 'Teacher only' });
  next();
};
const studentOnly = (req, res, next) => {
  if (req.user?.role !== 'student') return res.status(403).json({ message: 'Student only' });
  next();
};

/* ── ADMIN: recent activity feed ── */
router.get('/admin', protect, adminOnly, async (req, res) => {
  try {
    const limit = 15;

    const [students, teachers, classes, subjects] = await Promise.all([
      Student.find().sort({ createdAt: -1 }).limit(6).lean(),
      Teacher.find().sort({ createdAt: -1 }).limit(4).lean(),
      Class.find().sort({ createdAt: -1 }).limit(3).lean(),
      Subject.find().sort({ createdAt: -1 }).limit(3).lean(),
    ]);

    const activities = [];

    students.forEach(s => activities.push({
      id:    `stu_${s._id}`,
      type:  'admission',
      title: 'New student admitted',
      body:  s.name || s.user?.name || 'Unknown student',
      meta:  s.className ? `Class: ${s.className}` : 'No class assigned',
      time:  s.admissionDate || s.createdAt,
      icon:  'graduation',
      color: 'indigo',
    }));

    teachers.forEach(t => activities.push({
      id:    `tch_${t._id}`,
      type:  'teacher',
      title: 'Teacher joined',
      body:  t.name || 'Unknown teacher',
      meta:  t.specialization || t.qualification || 'Faculty member',
      time:  t.joiningDate || t.createdAt,
      icon:  'user',
      color: 'emerald',
    }));

    classes.forEach(c => activities.push({
      id:    `cls_${c._id}`,
      type:  'class',
      title: 'Class created',
      body:  `${c.name} – Section ${c.section}`,
      meta:  `Grade ${c.grade}${c.room ? ` · Room ${c.room}` : ''}`,
      time:  c.createdAt,
      icon:  'monitor',
      color: 'amber',
    }));

    subjects.forEach(s => activities.push({
      id:    `sub_${s._id}`,
      type:  'subject',
      title: 'Subject added',
      body:  s.name,
      meta:  `Code: ${s.code}${s.className ? ` · ${s.className}` : ''}`,
      time:  s.createdAt,
      icon:  'book',
      color: 'pink',
    }));

    // Sort by time desc and limit
    activities.sort((a, b) => new Date(b.time) - new Date(a.time));

    res.json({ data: activities.slice(0, limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── TEACHER: their own activity ── */
router.get('/teacher', protect, teacherOnly, async (req, res) => {
  try {
    const teacher  = await Teacher.findOne({ user: req.user._id }).lean();
    const totalStu = await Student.countDocuments();
    const recent   = await Student.find().sort({ createdAt: -1 }).limit(5).lean();

    const activities = [];

    activities.push({
      id: 'tch_self', type: 'info', icon: 'user', color: 'emerald',
      title: 'Your profile', body: teacher?.name || req.user.name,
      meta: teacher?.specialization || 'No specialization set',
      time: teacher?.joiningDate || teacher?.createdAt || new Date(),
    });

    activities.push({
      id: 'tch_stu_count', type: 'info', icon: 'users', color: 'indigo',
      title: `${totalStu} students enrolled`,
      body: 'Total students in the school',
      meta: 'Updated now', time: new Date(),
    });

    recent.forEach(s => activities.push({
      id:    `tch_stu_${s._id}`,
      type:  'admission', icon: 'graduation', color: 'amber',
      title: 'Student joined',
      body:  s.name || 'Unknown student',
      meta:  s.className ? `Class: ${s.className}` : 'No class',
      time:  s.admissionDate || s.createdAt,
    }));

    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    res.json({ data: activities.slice(0, 10) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ── STUDENT: their own activity ── */
router.get('/student', protect, studentOnly, async (req, res) => {
  try {
    let student = await Student.findOne({ user: req.user._id }).lean();
    if (!student) student = await Student.findOne({ email: req.user.email }).lean();

    const activities = [];

    if (student) {
      activities.push({
        id: 'stu_admission', type: 'admission', icon: 'graduation', color: 'amber',
        title: 'Admission confirmed',
        body:  student.name,
        meta:  student.className ? `Enrolled in ${student.className}` : 'Class not assigned',
        time:  student.admissionDate || student.createdAt,
      });
      if (student.parentName) {
        activities.push({
          id: 'stu_parent', type: 'info', icon: 'user', color: 'indigo',
          title: 'Guardian registered',
          body:  student.parentName,
          meta:  student.parentPhone || 'No phone on file',
          time:  student.createdAt,
        });
      }
    }

    activities.push({
      id: 'stu_session', type: 'system', icon: 'zap', color: 'emerald',
      title: 'Academic year active',
      body:  'EduSphere · AY 2025–26',
      meta:  'Session started', time: new Date(new Date().getFullYear(), 3, 1),
    });

    activities.sort((a, b) => new Date(b.time) - new Date(a.time));
    res.json({ data: activities });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;