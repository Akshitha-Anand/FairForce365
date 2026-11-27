import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import LoginPage from './pages/LoginPage';

// HR Pages
import HRDashboard from './pages/hr/HRDashboard';
import HREmployees from './pages/hr/HREmployees';
import EmployeeProfileHR from './pages/hr/EmployeeProfile';
import HRShifts from './pages/hr/HRShifts';
import HRSchedule from './pages/hr/HRSchedule';
import HRLeave from './pages/hr/HRLeave';
import HRShiftRequests from './pages/hr/HRShiftRequests';
import HRFairness from './pages/hr/HRFairness';
import HRComplaints from './pages/hr/HRComplaints';
import HRAnalytics from './pages/hr/HRAnalytics';
import HRSettings from './pages/hr/HRSettings';

// Employee Pages
import EmployeeDashboard from './pages/employee/EmployeeDashboard';
import EmployeeSchedule from './pages/employee/EmployeeSchedule';
import EmployeeLeave from './pages/employee/EmployeeLeave';
import EmployeeShiftRequests from './pages/employee/EmployeeShiftRequests';
import EmployeePreferences from './pages/employee/EmployeePreferences';
import EmployeeWorkload from './pages/employee/EmployeeWorkload';
import EmployeeComplaints from './pages/employee/EmployeeComplaints';
import EmployeeNotifications from './pages/employee/EmployeeNotifications';
import EmployeeProfileUser from './pages/employee/EmployeeProfile';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ className: 'text-sm shadow-modal border border-slate-100' }} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          
          {/* HR Routes */}
          <Route path="/hr/*" element={<ProtectedRoute role="hr"><AppLayout><Routes>
            <Route path="dashboard" element={<HRDashboard />} />
            <Route path="employees" element={<HREmployees />} />
            <Route path="employees/:id" element={<EmployeeProfileHR />} />
            <Route path="shifts" element={<HRShifts />} />
            <Route path="schedule" element={<HRSchedule />} />
            <Route path="leave" element={<HRLeave />} />
            <Route path="shift-requests" element={<HRShiftRequests />} />
            <Route path="fairness" element={<HRFairness />} />
            <Route path="complaints" element={<HRComplaints />} />
            <Route path="analytics" element={<HRAnalytics />} />
            <Route path="settings" element={<HRSettings />} />
            <Route path="ai-scheduler" element={<Navigate to="/hr/schedule" replace />} />
            <Route path="*" element={<Navigate to="/hr/dashboard" replace />} />
          </Routes></AppLayout></ProtectedRoute>} />

          {/* Employee Routes */}
          <Route path="/employee/*" element={<ProtectedRoute role="employee"><AppLayout><Routes>
            <Route path="dashboard" element={<EmployeeDashboard />} />
            <Route path="schedule" element={<EmployeeSchedule />} />
            <Route path="leave" element={<EmployeeLeave />} />
            <Route path="shift-requests" element={<EmployeeShiftRequests />} />
            <Route path="preferences" element={<EmployeePreferences />} />
            <Route path="workload" element={<EmployeeWorkload />} />
            <Route path="complaints" element={<EmployeeComplaints />} />
            <Route path="notifications" element={<EmployeeNotifications />} />
            <Route path="profile" element={<EmployeeProfileUser />} />
            <Route path="*" element={<Navigate to="/employee/dashboard" replace />} />
          </Routes></AppLayout></ProtectedRoute>} />

          {/* Default Route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
