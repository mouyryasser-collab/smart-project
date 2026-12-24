import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { alertService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading } from '../components/common';

export default function Alerts() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [severity, setSeverity] = useState('ALL');
  const [ack, setAck] = useState('ALL');

  const load = async () => {
    setLoading(true);
    try { setAlerts(await alertService.list()); setError(''); } catch (err) { setError(err.response?.data?.message || 'API alertes indisponible.'); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const acknowledge = async (id) => {
    try { await alertService.ack(id); await load(); } catch (err) { setError(err.response?.data?.message || 'Accusé de réception impossible.'); }
  };
  const filtered = alerts.filter((a) => (severity === 'ALL' || a.severity === severity) && (ack === 'ALL' || (ack === 'ACK' ? a.acknowledged : !a.acknowledged)));
  if (loading) return <Loading />;
  return (
    <div>
      <div className="page-heading"><div><p>Incidents et notifications</p><h1>Alertes</h1></div></div>
      {error && <ErrorState message={error} onRetry={load} />}
      <div className="toolbar"><select value={severity} onChange={(e) => setSeverity(e.target.value)}><option value="ALL">Toutes les gravités</option><option value="critical">Critique</option><option value="warning">Avertissement</option><option value="info">Information</option></select><select value={ack} onChange={(e) => setAck(e.target.value)}><option value="ALL">Tous les statuts</option><option value="ACK">Acquittées</option><option value="UNACK">Non acquittées</option></select></div>
      {filtered.length === 0 ? <EmptyState title="Aucune alerte" text="Aucune alerte ne correspond aux filtres." /> : (
        <div className="alert-list">{filtered.map((a) => (
          <article className={`alert-card ${a.severity.toLowerCase()}`} key={a._id}>
            <div className="alert-level">{a.severity}</div>
            <div className="alert-content"><h2>{a.type}</h2><p>{a.message}</p><small>{a.deviceId}{a.batchId ? ` · Lot ${a.batchId}` : ''} · {new Date(a.createdAt).toLocaleString('fr-FR')}</small></div>
            {a.acknowledged ? <span className="ack-badge"><Check size={14} /> Acquittée</span> : <button className="button secondary" onClick={() => acknowledge(a._id)}><Check size={15} /> Acquitter</button>}
          </article>
        ))}</div>
      )}
    </div>
  );
}
