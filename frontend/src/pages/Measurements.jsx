import React, { useEffect, useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';
import { batchService, deviceService, measurementService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading } from '../components/common';
import { getSourcePresentation } from '../utils/apiValues';

export default function Measurements() {
  const [devices, setDevices] = useState([]);
  const [batches, setBatches] = useState([]);
  const [measurements, setMeasurements] = useState([]);
  const [stats, setStats] = useState(null);
  const [deviceId, setDeviceId] = useState('');
  const [batchId, setBatchId] = useState('');
  const [period, setPeriod] = useState('24h');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    if (period === 'custom' && fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
      setError('La date de début doit précéder la date de fin.');
      setMeasurements([]);
      setStats(null);
      setLoading(false);
      return;
    }
    try {
      const params = {
        deviceId: deviceId || undefined,
        batchId: batchId || undefined,
        from: period === 'custom' && fromDate ? new Date(fromDate).toISOString() : undefined,
        to: period === 'custom' && toDate ? new Date(toDate).toISOString() : undefined,
      };
      const [ds, bs, ms] = await Promise.all([deviceService.list(), batchService.list(), measurementService.list(params)]);
      setDevices(ds); setBatches(bs); setMeasurements(ms);
      if (batchId) setStats(await measurementService.stats(batchId));
      else setStats(null);
      setError('');
    } catch (err) { setError(err.response?.data?.message || 'Historique des mesures indisponible.'); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [deviceId, batchId, period, fromDate, toDate]);

  const filtered = useMemo(() => {
    const hours = period === '1h' ? 1 : period === '24h' ? 24 : null;
    if (period === 'custom') {
      const start = fromDate ? new Date(fromDate).getTime() : -Infinity;
      const end = toDate ? new Date(toDate).getTime() : Infinity;
      return measurements.filter((m) => {
        const timestamp = new Date(m.timestamp).getTime();
        return timestamp >= start && timestamp <= end;
      });
    }
    if (!hours) return measurements;
    const cutoff = Date.now() - hours * 3600000;
    return measurements.filter((m) => new Date(m.timestamp).getTime() >= cutoff);
  }, [measurements, period, fromDate, toDate]);
  const chartData = filtered.map((m) => ({ ...m, time: new Date(m.timestamp).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) }));
  const selectedBatch = batches.find((b) => b._id === batchId);
  const tooltipTimestamp = (_, payload) => {
    const timestamp = payload[0]?.payload?.timestamp;
    return timestamp ? new Date(timestamp).toLocaleString('fr-FR') : '';
  };

  if (loading) return <Loading />;
  return (
    <div>
      <div className="page-heading"><div><p>Historique télémétrique</p><h1>Mesures</h1></div></div>
      {error && <ErrorState message={error} onRetry={load} />}
      <div className="toolbar measurement-toolbar"><select value={deviceId} onChange={(e) => setDeviceId(e.target.value)}><option value="">Tous les appareils</option>{devices.map((d) => <option key={d._id} value={d.deviceId}>{d.name}</option>)}</select><select value={batchId} onChange={(e) => setBatchId(e.target.value)}><option value="">Tous les lots</option>{batches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}</select><div className="period-buttons">{[['1h','1 heure'],['24h','24 heures'],['all','Tout'],['custom','Période personnalisée']].map(([key,label]) => <button key={key} className={period === key ? 'active' : ''} onClick={() => setPeriod(key)}>{label}</button>)}</div>{period === 'custom' && <div className="date-filters"><label>Du<input type="datetime-local" value={fromDate} onChange={(e) => setFromDate(e.target.value)} /></label><label>Au<input type="datetime-local" value={toDate} onChange={(e) => setToDate(e.target.value)} /></label></div>}</div>
      {stats && <div className="metrics-grid stats-grid">{[['Temp. moyenne', stats.avgTemp, '°C'],['Temp. minimale', stats.minTemp, '°C'],['Temp. maximale', stats.maxTemp, '°C'],['Humidité moyenne', stats.avgHum, '%'],['Mesures', stats.count, '']].map(([label,value,suffix]) => <div className="metric-card" key={label}><div><span>{label}</span><strong>{value}{suffix}</strong></div></div>)}</div>}
      {chartData.length === 0 ? <EmptyState title="Aucune mesure" text="Aucune donnée ne correspond aux filtres sélectionnés." /> : (
        <>
          <section className="panel chart-panel"><div className="panel-header"><h2>Température</h2></div><ResponsiveContainer width="100%" height={280}><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="time" /><YAxis unit="°C" /><Tooltip labelFormatter={tooltipTimestamp} /><Legend />{selectedBatch && <><ReferenceLine y={selectedBatch.minTemp} stroke="#f59e0b" label="Min" /><ReferenceLine y={selectedBatch.maxTemp} stroke="#ef4444" label="Max" /></>}<Line type="monotone" dataKey="temperature" name="Température" stroke="#2563eb" dot={false} /></LineChart></ResponsiveContainer></section>
          <section className="panel chart-panel"><div className="panel-header"><h2>Humidité</h2></div><ResponsiveContainer width="100%" height={280}><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="time" /><YAxis unit="%" /><Tooltip labelFormatter={tooltipTimestamp} /><Legend />{selectedBatch && <><ReferenceLine y={selectedBatch.minHum} stroke="#f59e0b" label="Min" /><ReferenceLine y={selectedBatch.maxHum} stroke="#ef4444" label="Max" /></>}<Line type="monotone" dataKey="humidity" name="Humidité" stroke="#06b6d4" dot={false} /></LineChart></ResponsiveContainer></section>
        </>
      )}
      {chartData.length > 0 && <section className="panel"><div className="panel-header"><h2>Historique détaillé</h2></div><div className="table-wrap"><table><thead><tr><th>Date</th><th>Température</th><th>Humidité</th><th>Source</th><th>Conformité</th></tr></thead><tbody>{[...chartData].reverse().slice(0,100).map((m) => { const source = getSourcePresentation(m.source); return <tr key={m._id}><td>{new Date(m.timestamp).toLocaleString('fr-FR')}</td><td>{m.temperature} °C</td><td>{m.humidity} %</td><td><span className={`source-badge ${source.className}`}>{source.label}</span></td><td>{m.inRange ? 'Dans les seuils' : 'Hors seuil'}</td></tr>; })}</tbody></table></div></section>}
    </div>
  );
}
