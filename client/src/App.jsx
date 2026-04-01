import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SettingsProvider } from './context/SettingsContext';
import CreateUserPage from "./pages/admin/CreateUserPage";
import DashboardLayout from './layouts/DashboardLayout';
import LoginPage from './pages/LoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentsPage from './pages/admin/StudentsPage';
import TeachersPage from './pages/admin/TeachersPage';
import TimetablePage from './pages/admin/TimetablePage';
import AnnouncementsPage from './pages/admin/AnnouncementsPage';
import SystemSettingsPage from './pages/admin/SystemSettingsPage';
import ClassesPage from './pages/admin/ClassesPage';
import SubjectsPage from './pages/admin/SubjectsPage';
import AdmissionPage from './pages/admin/AdmissionPage';
import AttendancePage from './pages/admin/AttendancePage';
import FeesPage from "./pages/admin/FeesPage";
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import MarkAttendancePage from './pages/teacher/MarkAttendancePage';
import UploadMarksPage from './pages/teacher/UploadMarksPage';
import TeacherTimetablePage from './pages/teacher/TeacherTimetablePage';
import StudyMaterialPage from './pages/teacher/StudyMaterialPage';
import MyStudentsPage from './pages/teacher/MyStudentsPage';
import StudentPerformancePage from './pages/teacher/StudentPerformancePage';
import StudentDashboard from './pages/student/StudentDashboard';
import StudentAttendancePage from './pages/student/StudentAttendancePage';
import StudentMarksPage from './pages/student/StudentMarksPage';
import StudentProfilePage from './pages/student/StudentProfilePage';
import StudentTimetablePage from './pages/student/StudentTimetablePage';
import StudentMaterialsPage from './pages/student/StudentMaterialsPage';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

const RoleRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  if (user.role === 'teacher') return <Navigate to="/teacher/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<RoleRedirect />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="students" element={<StudentsPage />} />
            <Route path="teachers" element={<TeachersPage />} />
            <Route path="classes" element={<ClassesPage />} />
            <Route path="subjects" element={<SubjectsPage />} />
            <Route path="admission"    element={<AdmissionPage />} />
            <Route path="attendance"   element={<AttendancePage />} />
            <Route path="fees"         element={<FeesPage />} />
            <Route path="create-user" element={<CreateUserPage />} />
            <Route path="timetable" element={<TimetablePage />} />
            <Route path="announcements" element={<AnnouncementsPage />} />
            <Route path="settings" element={<SystemSettingsPage />} />
          </Route>

          {/* Teacher Routes */}
          <Route path="/teacher" element={<ProtectedRoute roles={['teacher']}><DashboardLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<TeacherDashboard />} />
            <Route path="attendance" element={<MarkAttendancePage />} />
            <Route path="marks" element={<UploadMarksPage />} />
            <Route path="timetable" element={<TeacherTimetablePage />} />
            <Route path="materials" element={<StudyMaterialPage />} />
            <Route path="students" element={<MyStudentsPage />} />
            <Route path="performance" element={<StudentPerformancePage />} />
          </Route>

          {/* Student Routes */}
          <Route path="/student" element={<ProtectedRoute roles={['student']}><DashboardLayout /></ProtectedRoute>}>
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="attendance" element={<StudentAttendancePage />} />
            <Route path="marks" element={<StudentMarksPage />} />
            <Route path="profile" element={<StudentProfilePage />} />
            <Route path="timetable" element={<StudentTimetablePage />} />
            <Route path="materials" element={<StudentMaterialsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}