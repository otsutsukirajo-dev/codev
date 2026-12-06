import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext.jsx';
import AdminDashboard from '../pages/admin/Dashboard.jsx';
import ClientDashboard from '../pages/client/Dashboard.jsx';
import HomePage from '../pages/HomePage.jsx';
import WorkerDashboard from '../pages/worker/Dashboard.jsx';
import RoleRoute from './RoleRoute.jsx';

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route element={<AuthProvider><Outlet /></AuthProvider>}>
          <Route path="/client" element={<RoleRoute allowedRoles={['client']}><ClientDashboard /></RoleRoute>} />
          <Route path="/admin" element={<RoleRoute allowedRoles={['admin']}><AdminDashboard /></RoleRoute>} />
          <Route path="/worker" element={<RoleRoute allowedRoles={['worker']}><WorkerDashboard /></RoleRoute>} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
