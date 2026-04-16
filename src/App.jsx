import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import NotFound from './pages/NotFound';
import Unauthorized from './pages/Unauthorized';

import JobListings from './pages/candidate/JobListings';
import JobDetail from './pages/candidate/JobDetail';
import MyApplications from './pages/candidate/MyApplications';

import RecruiterJobs from './pages/recruiter/RecruiterJobs';
import JobForm from './pages/recruiter/JobForm';
import Applicants from './pages/recruiter/Applicants';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminJobs from './pages/admin/AdminJobs';
import AdminApplications from './pages/admin/AdminApplications';
import Profile from './pages/Profile';

const HomeRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (user.role === 'RECRUITER') return <Navigate to="/recruiter/jobs" replace />;
  return <Navigate to="/jobs" replace />;
};

const App = () => (
  <div style={{ minHeight: '100vh', background: 'var(--bg-base)' }}>
    <Navbar />
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      <Route path="/" element={<HomeRedirect />} />

      {/* Candidate */}
      <Route path="/jobs" element={
        <ProtectedRoute allowedRoles={['CANDIDATE','RECRUITER','ADMIN']}><JobListings /></ProtectedRoute>
      } />
      <Route path="/jobs/:id" element={
        <ProtectedRoute allowedRoles={['CANDIDATE','RECRUITER','ADMIN']}><JobDetail /></ProtectedRoute>
      } />
      <Route path="/applications" element={
        <ProtectedRoute allowedRoles={['CANDIDATE']}><MyApplications /></ProtectedRoute>
      } />

      {/* Recruiter */}
      <Route path="/recruiter/jobs" element={
        <ProtectedRoute allowedRoles={['RECRUITER']}><RecruiterJobs /></ProtectedRoute>
      } />
      <Route path="/recruiter/jobs/new" element={
        <ProtectedRoute allowedRoles={['RECRUITER']}><JobForm mode="create" /></ProtectedRoute>
      } />
      <Route path="/recruiter/jobs/:id/edit" element={
        <ProtectedRoute allowedRoles={['RECRUITER']}><JobForm mode="edit" /></ProtectedRoute>
      } />
      <Route path="/recruiter/jobs/:id/applicants" element={
        <ProtectedRoute allowedRoles={['RECRUITER']}><Applicants /></ProtectedRoute>
      } />

      {/* Admin */}
      <Route path="/admin" element={
        <ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
      } />
      <Route path="/admin/users" element={
        <ProtectedRoute allowedRoles={['ADMIN']}><AdminUsers /></ProtectedRoute>
      } />
      <Route path="/admin/jobs" element={
        <ProtectedRoute allowedRoles={['ADMIN']}><AdminJobs /></ProtectedRoute>
      } />
      <Route path="/admin/applications" element={
        <ProtectedRoute allowedRoles={['ADMIN']}><AdminApplications /></ProtectedRoute>
      } />

      <Route path="*" element={<NotFound />} />
      {/* Profile — all authenticated roles */}
      <Route path="/profile" element={
        <ProtectedRoute allowedRoles={['CANDIDATE','RECRUITER','ADMIN']}><Profile /></ProtectedRoute>
      } />
    </Routes>
  </div>
);

export default App;
