import React, { useEffect, useState } from 'react';
import { auditService, userService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading } from '../components/common';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = async () => {
    setLoading(true);
    try {
      const [auditLogs, userList] = await Promise.all([auditService.list(), userService.list()]);
      setLogs(auditLogs);
      setUsers(userList);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'API journaux indisponible.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);
  if (loading) return <Loading />;
  return (
    <div>
      <div className="page-heading"><div><p>Traçabilité des actions</p><h1>Journaux d’audit</h1></div></div>
      {error && <ErrorState message={error} onRetry={load} />}
      {logs.length === 0 ? <EmptyState title="Aucun journal" /> : <div className="table-wrap panel"><table><thead><tr><th>Date</th><th>Action</th><th>Utilisateur</th><th>Rôle</th><th>Détails</th></tr></thead><tbody>{logs.map((l) => {
        const userId = typeof l.userId === 'object' ? l.userId?._id : l.userId;
        const userName = typeof l.userId === 'object' ? l.userId?.name : users.find((user) => user._id === userId)?.name;
        return <tr key={l._id}><td>{new Date(l.createdAt).toLocaleString('fr-FR')}</td><td><strong>{l.action}</strong></td><td>{userName || userId || 'Inconnu'}</td><td>{l.role}</td><td>{typeof l.details === 'string' ? l.details : JSON.stringify(l.details)}</td></tr>;
      })}</tbody></table></div>}
    </div>
  );
}
