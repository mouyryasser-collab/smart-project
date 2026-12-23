import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Layout from './components/layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import Batches from './pages/Batches';
import Measurements from './pages/Measurements';
import Alerts from './pages/Alerts';
import Users from './pages/Users';
import AuditLogs from './pages/AuditLogs';
import { Loading } from './components/common';

function Protected({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Restauration de la session..." />;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <div className="forbidden"><h1>Accès interdit</h1><p>Cette page est réservée aux administrateurs.</p></div>;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="devices" element={<Devices />} />
        <Route path="batches" element={<Batches />} />
        <Route path="measurements" element={<Measurements />} />
        <Route path="alerts" element={<Alerts />} />
        <Route path="users" element={<Protected adminOnly><Users /></Protected>} />
        <Route path="audit-logs" element={<Protected adminOnly><AuditLogs /></Protected>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
