import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const SettingsContext = createContext({ reload: () => {} });

export const useSettings = () => useContext(SettingsContext);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({});
  const [loading,  setLoading]  = useState(true);

  const load = async () => {
    try {
      const r = await api.get('/settings/public');
      setSettings(r.data.data || {});
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  // Helper: get a setting value with fallback
  const get = (key, fallback = null) => settings[key] ?? fallback;

  // Calculate grade from percentage using grading scale
  const calcGrade = (obtained, max) => {
    if (!obtained || !max) return '—';
    const pct   = (parseFloat(obtained) / parseFloat(max)) * 100;
    const scale = settings['grading.scale'];
    if (scale && Array.isArray(scale)) {
      const match = scale.find(g => pct >= g.min && pct <= g.max);
      return match ? match.grade : 'F';
    }
    // fallback
    if (pct >= 90) return 'A+'; if (pct >= 80) return 'A'; if (pct >= 70) return 'B+';
    if (pct >= 60) return 'B';  if (pct >= 50) return 'C+'; if (pct >= 40) return 'C';
    if (pct >= 35) return 'D';  return 'F';
  };

  const getGradeRemark = (grade) => {
    const scale = settings['grading.scale'];
    if (!scale) return '';
    const match = scale.find(g => g.grade === grade);
    return match?.remark || '';
  };

  const isAttendanceLow  = pct => pct < (settings['attendance.minPercentage'] ?? 75);
  const isAttendanceWarn = pct => pct < (settings['attendance.warningAt'] ?? 80);
  const passingPct       = settings['attendance.minPercentage'] ?? 75;
  const passingMarks     = settings['grading.passingMarks'] ?? 35;
  const schoolName       = settings['academic.schoolName'] ?? 'EduSphere School';
  const schoolMotto      = settings['academic.schoolMotto'] ?? 'Knowledge is Power';
  const sessionName      = settings['academic.sessionName'] ?? '2025-2026';
  const _workingDays = settings['academic.workingDays'];
  const workingDays  = Array.isArray(_workingDays) && _workingDays.length > 0
    ? _workingDays
    : ['Monday','Tuesday','Wednesday','Thursday','Friday'];
  const periodsPerDay    = settings['academic.periodsPerDay'] ?? 8;
  const periodDuration   = settings['academic.periodDuration'] ?? 45;
  const primaryColor     = settings['appearance.primaryColor'] ?? 'purple';
  const canTeacherUploadMaterials = settings['permissions.teacherCanUploadMaterials'] ?? true;
  const canTeacherMarkAttendance  = settings['permissions.teacherCanMarkAttendance']  ?? true;
  const canStudentDownload        = settings['permissions.studentCanDownloadMaterials'] ?? true;

  /**
   * Auto-generate period times starting from 08:00
   * given a period duration (minutes) and count.
   */
  const generatePeriodTimes = (count = periodsPerDay, duration = periodDuration, startHour = 8, startMin = 0) => {
    const periods = [];
    let cur = startHour * 60 + startMin;
    for (let i = 0; i < count; i++) {
      const sh = Math.floor(cur / 60), sm = cur % 60;
      const eh = Math.floor((cur + duration) / 60), em = (cur + duration) % 60;
      periods.push({
        periodNumber: i + 1,
        startTime: `${String(sh).padStart(2,'0')}:${String(sm).padStart(2,'0')}`,
        endTime:   `${String(eh).padStart(2,'0')}:${String(em).padStart(2,'0')}`,
        subject: '', teacher: '', room: '',
      });
      cur += duration + 5; // 5-min break between periods
    }
    return periods;
  };

  return (
    <SettingsContext.Provider value={{
      settings, loading, reload: load,
      get, calcGrade, getGradeRemark,
      isAttendanceLow, isAttendanceWarn,
      passingPct, passingMarks,
      schoolName, schoolMotto, sessionName,
      workingDays, periodsPerDay, periodDuration, primaryColor,
      generatePeriodTimes,
      canTeacherUploadMaterials, canTeacherMarkAttendance, canStudentDownload,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}