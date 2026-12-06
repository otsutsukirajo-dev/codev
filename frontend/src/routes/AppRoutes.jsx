import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext.jsx';
import AdminDashboard from '../pages/admin/Dashboard.jsx';
import ForgotPassword from '../pages/auth/ForgotPassword.jsx';
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import ResetPassword from '../pages/auth/ResetPassword.jsx';
import ClientDashboard from '../pages/client/Dashboard.jsx';
import WorkerDashboard from '../pages/worker/Dashboard.jsx';
import HomePage from '../pages/HomePage.jsx';
import RoleRoute from './RoleRoute.jsx';

function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/client" element={<RoleRoute allowedRoles={['client']}><ClientDashboard /></RoleRoute>} />
          <Route path="/admin" element={<RoleRoute allowedRoles={['admin']}><AdminDashboard /></RoleRoute>} />
          <Route path="/worker" element={<RoleRoute allowedRoles={['worker']}><WorkerDashboard /></RoleRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default AppRoutes;
