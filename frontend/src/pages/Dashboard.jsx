import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Package, Radio, Thermometer, Droplets, Activity } from 'lucide-react';
import { deviceService, batchService, measurementService, alertService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading } from '../components/common';
import { formatApiValue, getSourcePresentation, normalizeApiValue } from '../utils/apiValues';

export default function Dashboard() {
  const [data, setData] = useState({ devices: [], batches: [], measurements: [], alerts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const busy = useRef(false);

  const load = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const [devices, batches, measurements, alerts] = await Promise.all([
        deviceService.list(), batchService.list(), measurementService.list({}), alertService.list(),
      ]);
      setData({ devices, batches, measurements, alerts });
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Serveur indisponible ou endpoint inaccessible.');
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = setInterval(load, 4000);
    return () => clearInterval(timer);
  }, [load]);

  if (loading) return <Loading label="Chargement du tableau de bord..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  const online = data.devices.filter((d) => normalizeApiValue(d.status) === 'online').length;
  const critical = data.alerts.filter((a) => normalizeApiValue(a.severity) === 'critical' && !a.acknowledged).length;
  const latest = data.measurements.at(-1);
  const source = latest
    ? getSourcePresentation(latest.source)
    : { label: 'INDISPONIBLE', className: 'unknown' };
  const cards = [
    { label: 'Appareils', value: data.devices.length, icon: Radio, tone: 'blue' },
    { label: 'En ligne', value: online, icon: Activity, tone: 'green' },
    { label: 'Hors ligne', value: data.devices.length - online, icon: Radio, tone: 'gray' },
    { label: 'Lots actifs', value: data.batches.filter((b) => b.active).length, icon: Package, tone: 'blue' },
    { label: 'Alertes critiques', value: critical, icon: AlertTriangle, tone: 'red' },
  ];

  return (
    <div>
      <div className="page-heading"><div><p>Supervision en temps réel</p><h1>Tableau de bord</h1></div></div>
      <section className="metrics-grid">
        {cards.map(({ label, value, icon: Icon, tone }) => (
          <div className="metric-card" key={label}><div className={`metric-icon ${tone}`}><Icon size={20} /></div><div><span>{label}</span><strong>{value}</strong></div></div>
        ))}
      </section>
      <section className="dashboard-grid">
        <div className="panel">
          <div className="panel-header"><h2>Mesure actuelle</h2><span className={`source-badge ${source.className}`}>{source.label}</span></div>
          {latest ? (
            <div className="current-reading">
              <div><Thermometer size={22} /><span>Température</span><strong>{latest.temperature} °C</strong></div>
              <div><Droplets size={22} /><span>Humidité</span><strong>{latest.humidity} %</strong></div>
              <div className="reading-meta"><small>Dernière mesure</small><b>{new Date(latest.timestamp).toLocaleString('fr-FR')}</b></div>
            </div>
          ) : <EmptyState title="Aucune mesure" text="Attendez la prochaine transmission MQTT." />}
        </div>
        <div className="panel">
          <div className="panel-header"><h2>État des appareils</h2></div>
          <div className="device-status-list">
            {data.devices.map((d) => (
              <div key={d._id}><div className={`status-dot ${normalizeApiValue(d.status) === 'online' ? 'online' : 'offline'}`} /><div><strong>{d.name}</strong><small>{d.deviceId}</small></div><span className="led">LED {formatApiValue(d.ledState)}</span></div>
            ))}
          </div>
        </div>
      </section>
      <section className="panel batch-panel">
        <div className="panel-header"><h2>Lots surveillés</h2></div>
        {data.batches.length === 0 ? <EmptyState title="Aucun lot" text="Créez un lot depuis la page Lots." /> : (
          <div className="table-wrap"><table><thead><tr><th>Lot</th><th>Produit</th><th>Température</th><th>Humidité</th><th>Hors plage</th><th>Verdict</th></tr></thead><tbody>
            {data.batches.map((b) => <tr key={b._id}><td><strong>{b.name}</strong></td><td>{b.productType}</td><td>{b.minTemp} à {b.maxTemp} °C</td><td>{b.minHum} à {b.maxHum} %</td><td>{Math.floor(b.outOfRangeDurationSec / 60)} min {b.outOfRangeDurationSec % 60} s</td><td><span className={`verdict ${normalizeApiValue(b.verdict) === 'conforme' ? 'ok' : 'bad'}`}>{formatApiValue(b.verdict)}</span></td></tr>)}
          </tbody></table></div>
        )}
      </section>
    </div>
  );
}
