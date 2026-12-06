import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { AuthProvider } from '../contexts/AuthContext.jsx';
import { SettingsProvider } from '../contexts/SettingsContext.jsx';

import GlobalSettingsControls from '../components/common/GlobalSettingsControls.jsx';

import AdminDashboard from '../pages/admin/Dashboard.jsx';
import ForgotPassword from '../pages/auth/ForgotPassword.jsx';
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import ResetPassword from '../pages/auth/ResetPassword.jsx';
import ClientDashboard from '../pages/client/Dashboard.jsx';
import WorkerDashboard from '../pages/worker/Dashboard.jsx';

import RoleRoute from './RoleRoute.jsx';

function AppRoutes() {
  return (
    <BrowserRouter>
      <SettingsProvider>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            <Route
              path="/client"
              element={
                <RoleRoute allowedRoles={['client']}>
                  <ClientDashboard />
                </RoleRoute>
              }
            />

            <Route
              path="/admin"
              element={
                <RoleRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </RoleRoute>
              }
            />

            <Route
              path="/worker"
              element={
                <RoleRoute allowedRoles={['worker']}>
                  <WorkerDashboard />
                </RoleRoute>
              }
            />

            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>

          <GlobalSettingsControls />
        </AuthProvider>
      </SettingsProvider>
    </BrowserRouter>
  );
}

export default AppRoutes;