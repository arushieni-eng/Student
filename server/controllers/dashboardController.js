import User from "../models/User.js";
import Student from "../models/student.js";
import Teacher from "../models/teacher.js";
import Fee from "../models/fee.js";
import Class from "../models/class.js";
import Subject from "../models/subject.js";

/* ADMIN DASHBOARD */
export const getAdminDashboard = async (req, res) => {
  try {
    const Attendance = (await import("../models/attendance.js")).default;
    const [totalStudents, totalTeachers, totalClasses, totalSubjects, recentStudents, allFees, allAttendance] = await Promise.all([
      Student.countDocuments(),
      Teacher.countDocuments(),
      Class.countDocuments(),
      Subject.countDocuments(),
      Student.find().sort({ createdAt: -1 }).limit(5),
      Fee.find(),
      Attendance.find(),
    ]);

    // Attendance analytics
    const totalAtt    = allAttendance.length;
    const presentAtt  = allAttendance.filter(a => a.status === 'present' || a.status === 'late').length;
    const absentAtt   = allAttendance.filter(a => a.status === 'absent').length;
    const attPctAll   = totalAtt > 0 ? Math.round((presentAtt / totalAtt) * 100) : 0;
    const today       = new Date(); today.setHours(0,0,0,0);
    const tomorrow    = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
    const todayAtt    = allAttendance.filter(a => { const d = new Date(a.date); return d >= today && d < tomorrow; });
    const presentToday = todayAtt.filter(a => a.status === 'present' || a.status === 'late').length;

    // Fee analytics
    const totalFees    = allFees.length;
    const paidFees     = allFees.filter(f => f.status === 'paid');
    const pendingFees  = allFees.filter(f => f.status === 'pending');
    const overdueFees  = allFees.filter(f => f.status === 'overdue');

    const totalAmount   = allFees.reduce((s, f) => s + (f.amount || 0), 0);
    const collectedAmount = paidFees.reduce((s, f) => s + (f.amount || 0), 0);
    const pendingAmount   = pendingFees.reduce((s, f) => s + (f.amount || 0), 0);
    const overdueAmount   = overdueFees.reduce((s, f) => s + (f.amount || 0), 0);
    const collectionRate  = totalAmount > 0 ? Math.round((collectedAmount / totalAmount) * 100) : 0;

    // Monthly collection (last 6 months)
    const now = new Date();
    const monthlyCollection = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
      const monthPaid = paidFees.filter(f => {
        const pd = new Date(f.paidDate || f.updatedAt);
        return pd.getFullYear() === d.getFullYear() && pd.getMonth() === d.getMonth();
      }).reduce((s, f) => s + (f.amount || 0), 0);
      monthlyCollection.push({ label, amount: monthPaid });
    }

    res.json({
      data: {
        stats: {
          totalStudents, totalTeachers, totalClasses, totalSubjects,
          presentToday, totalAttendanceToday: todayAtt.length,
          totalAttendance: totalAtt, presentAll: presentAtt, absentAll: absentAtt,
          attendancePercentage: attPctAll,
        },
        fees: {
          total: totalFees, paid: paidFees.length, pending: pendingFees.length, overdue: overdueFees.length,
          totalAmount, collectedAmount, pendingAmount, overdueAmount, collectionRate,
          monthlyCollection,
          byType: [
            { label: 'Paid',    value: paidFees.length,    amount: collectedAmount, color: '#34D399' },
            { label: 'Pending', value: pendingFees.length,  amount: pendingAmount,  color: '#FCD34D' },
            { label: 'Overdue', value: overdueFees.length,  amount: overdueAmount,  color: '#F87171' },
          ],
        },
        recentStudents: recentStudents.map(s => ({
          _id: s._id,
          studentId: s.studentId || s._id.toString().slice(-6).toUpperCase(),
          admissionDate: s.admissionDate || s.createdAt,
          photo: s.photo || null,
          class: s.className ? { name: s.className, section: '' } : null,
          user: { name: s.name, email: s.email || '', isActive: true },
        })),
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* TEACHER DASHBOARD */
export const getTeacherDashboard = async (req, res) => {
  try {
    // Find teacher by user ID first, fallback to email
    let teacher = await Teacher.findOne({ user: req.user._id });
    if (!teacher) {
      teacher = await Teacher.findOne({ email: req.user.email });
      // Auto-link user ID for future lookups
      if (teacher) {
        teacher.user = req.user._id;
        await teacher.save();
      }
    }

    const totalStudents = await Student.countDocuments();

    res.json({
      data: {
        teacher: teacher
          ? {
              _id:             teacher._id,
              teacherId:       teacher.teacherId,
              qualification:   teacher.qualification,
              specialization:  teacher.subjects?.[0] || teacher.specialization || '',
              photo:           teacher.photo || null,
              classes:         teacher.assignedClasses || [],
              subjects:        teacher.subjects || [],
              assignedClasses: teacher.assignedClasses || [],
              user: { name: teacher.name || req.user.name, email: teacher.email || req.user.email },
            }
          : {
              user:            { name: req.user.name, email: req.user.email },
              classes:         [],
              subjects:        [],
              assignedClasses: [],
            },
        stats: {
          totalClasses:    teacher?.assignedClasses?.length || 0,
          totalSubjects:   teacher?.subjects?.length || 0,
          totalStudents,
          todayAttendance: 0,
        },
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/* STUDENT DASHBOARD */
export const getStudentDashboard = async (req, res) => {
  try {
    let student = await Student.findOne({ user: req.user._id });
    if (!student) student = await Student.findOne({ email: req.user.email });

    let stats = { totalPresent:0, totalAbsent:0, attendancePercentage:0, totalExams:0, marksPercentage:0, recentMarks:[], recentAttendance:[] };

    if (student) {
      const Attendance = (await import("../models/attendance.js")).default;
      const Marks      = (await import("../models/marks.js")).default;

      const [attRecords, marksRecords] = await Promise.all([
        Attendance.find({ student: student._id }).sort({ date:-1 }).limit(30),
        Marks.find({ student: student._id }).sort({ examDate:-1 }).populate('subject','name code'),
      ]);

      const present = attRecords.filter(a => a.status==='present'||a.status==='late').length;
      const absent  = attRecords.filter(a => a.status==='absent').length;
      const attPct  = attRecords.length > 0 ? Math.round((present/attRecords.length)*100) : 0;

      const totalObt = marksRecords.reduce((s,m) => s+m.marksObtained, 0);
      const totalMax = marksRecords.reduce((s,m) => s+m.maxMarks, 0);
      const marksPct = totalMax > 0 ? Math.round((totalObt/totalMax)*100) : 0;

      // Group marks by subject
      const bySubject = marksRecords.reduce((acc,m) => {
        const sub = m.subject?.name || 'Unknown';
        if (!acc[sub]) acc[sub] = { obtained:0, max:0, count:0, grade:m.grade };
        acc[sub].obtained += m.marksObtained;
        acc[sub].max      += m.maxMarks;
        acc[sub].count++;
        return acc;
      }, {});

      stats = {
        totalPresent: present,
        totalAbsent:  absent,
        totalDays:    attRecords.length,
        attendancePercentage: attPct,
        totalExams:   marksRecords.length,
        marksPercentage: marksPct,
        totalObtained: totalObt,
        totalMax,
        bySubject,
        recentMarks: marksRecords.slice(0,5).map(m=>({ subject:m.subject?.name||'?', obtained:m.marksObtained, max:m.maxMarks, grade:m.grade, examType:m.examType, date:m.examDate })),
        recentAttendance: attRecords.slice(0,7).map(a=>({ date:a.date, status:a.status })),
      };
    }

    res.json({
      data: {
        student: student ? {
          _id: student._id,
          studentId: student.studentId || student._id.toString().slice(-6).toUpperCase(),
          rollNumber: student.rollNumber,
          gender: student.gender,
          bloodGroup: student.bloodGroup,
          parentName: student.parentName,
          parentPhone: student.parentPhone,
          phone: student.phone,
          address: student.address,
          photo: student.photo || null,
          admissionDate: student.admissionDate || student.createdAt,
          class: student.className ? { name: student.className, section:'', grade:'' } : null,
          user: { name: student.name, email: student.email },
        } : null,
        stats,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};