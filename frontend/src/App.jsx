import React, { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ErrorState, Loading } from './components/common';

const Layout = lazy(() => import('./components/layout/Layout'));
const Login = lazy(() => import('./pages/Login'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Devices = lazy(() => import('./pages/Devices'));
const Batches = lazy(() => import('./pages/Batches'));
const Measurements = lazy(() => import('./pages/Measurements'));
const Alerts = lazy(() => import('./pages/Alerts'));
const Users = lazy(() => import('./pages/Users'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));

function Protected({ children, adminOnly = false }) {
  const { user, loading, restoreError, restoreSession } = useAuth();
  if (loading) return <Loading label="Restauration de la session..." />;
  if (restoreError) return <ErrorState message={restoreError} onRetry={restoreSession} />;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <div className="forbidden"><h1>Accès interdit</h1><p>Cette page est réservée aux administrateurs.</p></div>;
  return children;
}

export default function App() {
  return (
    <Suspense fallback={<Loading label="Chargement de l’interface..." />}>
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
    </Suspense>
  );
}
