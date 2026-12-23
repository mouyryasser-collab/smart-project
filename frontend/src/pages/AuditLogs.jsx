import { useEffect, useState } from 'react';
import { auditService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading } from '../components/common';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    auditService.list().then(setLogs).catch((err) => setError(err.response?.data?.message || 'API journaux indisponible.')).finally(() => setLoading(false));
  }, []);
  if (loading) return <Loading />;
  return (
    <div>
      <div className="page-heading"><div><p>Traçabilité des actions</p><h1>Journaux d’audit</h1></div></div>
      {error && <ErrorState message={error} />}
      {logs.length === 0 ? <EmptyState title="Aucun journal" /> : <div className="table-wrap panel"><table><thead><tr><th>Date</th><th>Action</th><th>Utilisateur</th><th>Rôle</th><th>Détails</th></tr></thead><tbody>{logs.map((l) => <tr key={l._id}><td>{new Date(l.createdAt).toLocaleString('fr-FR')}</td><td><strong>{l.action}</strong></td><td>{typeof l.userId === 'object' ? l.userId.name : l.userId}</td><td>{l.role}</td><td>{l.details}</td></tr>)}</tbody></table></div>}
    </div>
  );
}
