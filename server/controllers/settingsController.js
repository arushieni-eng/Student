import SystemSettings from "../models/systemSettings.js";

/* Default settings to seed on first run */
const DEFAULT_SETTINGS = [
  // Academic
  { key:"academic.sessionName",   value:"2025-2026",    category:"academic",     label:"Academic Session",    description:"Current academic year", type:"string" },
  { key:"academic.sessionStart",  value:"2025-04-01",   category:"academic",     label:"Session Start Date",  description:"Start of academic session", type:"string" },
  { key:"academic.sessionEnd",    value:"2026-03-31",   category:"academic",     label:"Session End Date",    description:"End of academic session", type:"string" },
  { key:"academic.workingDays",   value:["Monday","Tuesday","Wednesday","Thursday","Friday"], category:"academic", label:"Working Days", description:"School working days", type:"array" },
  { key:"academic.periodsPerDay", value:8,              category:"academic",     label:"Periods Per Day",     description:"Number of periods each day", type:"number" },
  { key:"academic.periodDuration",value:45,             category:"academic",     label:"Period Duration (min)",description:"Duration of each period in minutes", type:"number" },
  { key:"academic.schoolName",    value:"EduSphere School", category:"academic", label:"School Name",         description:"Official school name", type:"string" },
  { key:"academic.schoolMotto",   value:"Knowledge is Power", category:"academic",label:"School Motto",       description:"School motto/tagline", type:"string" },

  // Grading
  { key:"grading.system",         value:"percentage",   category:"grading",      label:"Grading System",      description:"percentage or gpa", type:"string" },
  { key:"grading.passingMarks",   value:35,             category:"grading",      label:"Passing Marks (%)",   description:"Minimum percentage to pass", type:"number" },
  { key:"grading.scale",          value:[
      { grade:"A+", min:90, max:100, points:4.0, remark:"Outstanding"  },
      { grade:"A",  min:80, max:89,  points:3.7, remark:"Excellent"    },
      { grade:"B+", min:70, max:79,  points:3.3, remark:"Very Good"    },
      { grade:"B",  min:60, max:69,  points:3.0, remark:"Good"         },
      { grade:"C+", min:50, max:59,  points:2.3, remark:"Above Average"},
      { grade:"C",  min:40, max:49,  points:2.0, remark:"Average"      },
      { grade:"D",  min:35, max:39,  points:1.0, remark:"Needs Work"   },
      { grade:"F",  min:0,  max:34,  points:0.0, remark:"Fail"         },
    ], category:"grading", label:"Grade Scale", description:"Grade boundaries", type:"array" },

  // Attendance
  { key:"attendance.minPercentage", value:75,           category:"attendance",   label:"Min Attendance (%)",  description:"Minimum required attendance", type:"number" },
  { key:"attendance.warningAt",     value:80,           category:"attendance",   label:"Warning Threshold (%)",description:"Show warning below this %", type:"number" },
  { key:"attendance.countLateAs",   value:"present",    category:"attendance",   label:"Count Late As",       description:"present or absent", type:"string" },

  // Notifications
  { key:"notifications.announcements", value:true,      category:"notifications",label:"Announcements",       description:"Enable announcement notifications", type:"boolean" },
  { key:"notifications.attendance",    value:true,      category:"notifications",label:"Attendance Alerts",   description:"Notify when attendance is low", type:"boolean" },
  { key:"notifications.marks",         value:true,      category:"notifications",label:"Marks Published",     description:"Notify when marks are uploaded", type:"boolean" },
  { key:"notifications.fees",          value:true,      category:"notifications",label:"Fee Reminders",       description:"Send fee due reminders", type:"boolean" },

  // Permissions
  { key:"permissions.teacherCanViewAllStudents", value:false, category:"permissions", label:"Teacher View All Students", description:"Allow teachers to see students outside their class", type:"boolean" },
  { key:"permissions.studentCanViewPeers",       value:false, category:"permissions", label:"Student View Peers",        description:"Allow students to see classmates", type:"boolean" },
  { key:"permissions.teacherCanUploadMaterials", value:true,  category:"permissions", label:"Teacher Upload Materials",  description:"Allow teachers to upload study materials", type:"boolean" },
  { key:"permissions.teacherCanMarkAttendance",  value:true,  category:"permissions", label:"Teacher Mark Attendance",   description:"Allow teachers to mark attendance", type:"boolean" },
  { key:"permissions.studentCanDownloadMaterials",value:true, category:"permissions", label:"Student Download Materials",description:"Allow students to download study materials", type:"boolean" },

  // Appearance
  { key:"appearance.primaryColor", value:"purple",      category:"appearance",   label:"Theme Color",         description:"admin/purple, teacher/green, student/amber", type:"string" },
  { key:"appearance.showPhotoInTable",value:true,       category:"appearance",   label:"Show Photos in Tables",description:"Display student/teacher photos in tables", type:"boolean" },
];

/* Seed defaults if not exist */
export const seedSettings = async () => {
  for (const s of DEFAULT_SETTINGS) {
    await SystemSettings.findOneAndUpdate(
      { key: s.key },
      { $setOnInsert: s },
      { upsert: true, new: false }
    );
  }
};

/* GET all settings (grouped by category) */
export const getSettings = async (req, res) => {
  try {
    const settings = await SystemSettings.find().sort({ category: 1, key: 1 });
    // Group by category
    const grouped = settings.reduce((acc, s) => {
      if (!acc[s.category]) acc[s.category] = {};
      acc[s.category][s.key.split('.').pop()] = {
        _id: s._id, key: s.key, value: s.value, label: s.label,
        description: s.description, type: s.type, updatedAt: s.updatedAt,
      };
      return acc;
    }, {});
    res.json({ success: true, data: grouped, flat: settings });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

/* GET single setting by key */
export const getSetting = async (req, res) => {
  try {
    const s = await SystemSettings.findOne({ key: req.params.key });
    if (!s) return res.status(404).json({ message: "Setting not found" });
    res.json({ success: true, data: s });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

/* GET public settings (for non-admin use) */
export const getPublicSettings = async (req, res) => {
  try {
    // Expose all non-sensitive settings to all logged-in roles
    const allowed = ["academic","grading","attendance","notifications","appearance","permissions"];
    const settings = await SystemSettings.find({ category: { $in: allowed } });
    const flat = settings.reduce((acc, s) => { acc[s.key] = s.value; return acc; }, {});
    res.json({ success: true, data: flat });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

/* UPDATE single setting */
export const updateSetting = async (req, res) => {
  try {
    const { value } = req.body;
    const s = await SystemSettings.findOneAndUpdate(
      { key: req.params.key },
      { value, updatedBy: req.user._id },
      { new: true }
    );
    if (!s) return res.status(404).json({ message: "Setting not found" });
    res.json({ success: true, data: s });
  } catch (err) { res.status(500).json({ message: err.message }); }
};

/* UPDATE multiple settings at once */
export const updateBulkSettings = async (req, res) => {
  try {
    const { settings } = req.body; // { "academic.schoolName": "...", ... }
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ message: "Invalid settings payload" });
    }

    const entries = Object.entries(settings);
    if (entries.length === 0) {
      return res.status(400).json({ message: "No settings provided" });
    }

    const updates = await Promise.all(
      entries.map(async ([key, value]) => {
        // Find the existing setting to get its metadata
        const existing = await SystemSettings.findOne({ key });
        if (existing) {
          // Update existing
          return SystemSettings.findOneAndUpdate(
            { key },
            { value, updatedBy: req.user?._id },
            { new: true }
          );
        } else {
          // Key not in DB yet — derive category from key prefix and upsert
          const category = key.split('.')[0];
          return SystemSettings.findOneAndUpdate(
            { key },
            { $set: { key, value, category, label: key, type: 'string', updatedBy: req.user?._id } },
            { new: true, upsert: true }
          );
        }
      })
    );

    const saved = updates.filter(Boolean).length;
    res.json({ success: true, message: `${saved} settings updated`, data: updates });
  } catch (err) {
    console.error("Settings save error:", err);
    res.status(500).json({ message: err.message || "Failed to save settings" });
  }
};