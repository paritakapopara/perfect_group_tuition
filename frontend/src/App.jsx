import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './components/ProtectedRoute';
import Header from './components/Header';
import Sidebar from './components/Sidebar';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import AdminLogin from './pages/AdminLogin';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageStudents from './pages/admin/ManageStudents';
import StudentDetails from './pages/admin/StudentDetails';
import ManageFaculty from './pages/admin/ManageFaculty';
import ManageBatches from './pages/admin/ManageBatches';
import ManageTimetable from './pages/admin/ManageTimetable';
import ManageTestTimetable from './pages/admin/ManageTestTimetable';
import ManageAttendance from './pages/admin/ManageAttendance';
import ManageMarks from './pages/admin/ManageMarks';
import ManageClasswork from './pages/admin/ManageClasswork';
import ManageFees from './pages/admin/ManageFees';
import ManageNotifications from './pages/admin/ManageNotifications';

// Faculty pages
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import ViewAssignedLectures from './pages/faculty/ViewAssignedLectures';
import StudentPerformance from './pages/faculty/StudentPerformance';
import FacultyClasswork from './pages/faculty/FacultyClasswork';
import FacultyAttendance from './pages/faculty/FacultyAttendance';
import FacultyMarks from './pages/faculty/FacultyMarks';
import FacultyTestTimetable from './pages/faculty/FacultyTestTimetable';
import FacultyNotifications from './pages/faculty/FacultyNotifications';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentMarks from './pages/student/StudentMarks';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentFees from './pages/student/StudentFees';
import StudentTimetable from './pages/student/StudentTimetable';
import StudentClasswork from './pages/student/StudentClasswork';
import StudentNotifications from './pages/student/StudentNotifications';

import './index.css';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user } = useAuth();

  const getPageTitle = () => {
    const roleLabels = { admin: 'Admin Portal', faculty: 'Faculty Panel', student: 'Student Portal' };
    return roleLabels[user?.role] || 'Dashboard';
  };

  return (
    <div className="app-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content-area">
        <Header onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} pageTitle={getPageTitle()} />
        <div className="page-content">{children}</div>
      </div>
    </div>
  );
};

const AppRoutes = () => {
  const { isAuthenticated, user } = useAuth();

  const getDefaultRedirect = () => {
    if (!isAuthenticated) return '/login';
    const map = { admin: '/admin/dashboard', faculty: '/faculty', student: '/student' };
    return map[user?.role] || '/login';
  };

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/admin" element={isAuthenticated && user?.role === 'admin' ? <Navigate to="/admin/dashboard" /> : <AdminLogin />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to={getDefaultRedirect()} /> : <Login />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to={getDefaultRedirect()} /> : <Register />} />
      <Route path="/forgot-password" element={isAuthenticated ? <Navigate to={getDefaultRedirect()} /> : <ForgotPassword />} />
      <Route path="/reset-password/:token" element={isAuthenticated ? <Navigate to={getDefaultRedirect()} /> : <ResetPassword />} />

      {/* Admin routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><AdminDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/students" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageStudents /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/student-details" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><StudentDetails /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/faculty" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageFaculty /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/batches" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageBatches /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/timetable" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageTimetable /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/test-timetable" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageTestTimetable /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/attendance" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageAttendance /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/marks" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageMarks /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/classwork" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageClasswork /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/fees" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageFees /></DashboardLayout></ProtectedRoute>} />
      <Route path="/admin/notifications" element={<ProtectedRoute allowedRoles={['admin']}><DashboardLayout><ManageNotifications /></DashboardLayout></ProtectedRoute>} />

      {/* Faculty routes */}
      <Route path="/faculty" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><FacultyDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/schedule" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><ViewAssignedLectures /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/marks" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><FacultyMarks /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/attendance" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><FacultyAttendance mode="students" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/my-attendance" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><FacultyAttendance mode="self" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/test-timetable" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><FacultyTestTimetable /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/classwork" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><FacultyClasswork /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/performance" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><StudentPerformance /></DashboardLayout></ProtectedRoute>} />
      <Route path="/faculty/notifications" element={<ProtectedRoute allowedRoles={['faculty']}><DashboardLayout><FacultyNotifications /></DashboardLayout></ProtectedRoute>} />

      {/* Student routes */}
      <Route path="/student" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentDashboard /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/marks" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentMarks /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/attendance" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentAttendance /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/fees" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentFees /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/timetable" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentTimetable type="lecture" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/test-timetable" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentTimetable type="test" /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/classwork" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentClasswork /></DashboardLayout></ProtectedRoute>} />
      <Route path="/student/notifications" element={<ProtectedRoute allowedRoles={['student']}><DashboardLayout><StudentNotifications /></DashboardLayout></ProtectedRoute>} />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to={getDefaultRedirect()} replace />} />
    </Routes>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <LanguageProvider>
          <AppRoutes />
        </LanguageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
