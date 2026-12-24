import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { batchService, deviceService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading, Modal } from '../components/common';
import { formatApiValue, normalizeApiValue } from '../utils/apiValues';

const blank = { name: '', productType: '', deviceId: '', minTemp: 2, maxTemp: 8, minHum: 40, maxHum: 75, maxOutOfRangeSec: 600, active: true };

export default function Batches() {
  const { user } = useAuth();
  const [batches, setBatches] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);

  const load = async () => {
    setLoading(true);
    try {
      const [bs, ds] = await Promise.all([batchService.list(), deviceService.list()]);
      setBatches(bs); setDevices(ds); setError('');
    } catch (err) { setError(err.response?.data?.message || 'API lots indisponible.'); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(blank); setModal(true); };
  const openEdit = (b) => { setEditing(b); setForm({ ...b, outOfRangeDurationSec: undefined }); setModal(true); };
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.productType || !form.deviceId) return setError('Nom, produit et appareil sont requis.');
    if (Number(form.minTemp) >= Number(form.maxTemp) || Number(form.minHum) >= Number(form.maxHum)) return setError('Les seuils minimaux doivent être inférieurs aux seuils maximaux.');
    if (Number(form.minHum) < 0 || Number(form.maxHum) > 100) return setError('L’humidité doit être comprise entre 0 et 100 %.');
    if (!Number.isFinite(Number(form.maxOutOfRangeSec)) || Number(form.maxOutOfRangeSec) < 0) return setError('La durée maximale doit être un nombre positif.');
    try {
      const body = { ...form, minTemp: Number(form.minTemp), maxTemp: Number(form.maxTemp), minHum: Number(form.minHum), maxHum: Number(form.maxHum), maxOutOfRangeSec: Number(form.maxOutOfRangeSec) };
      if (editing) await batchService.update(editing._id, body); else await batchService.create(body);
      setModal(false); await load();
    } catch (err) { setError(err.response?.data?.message || 'Enregistrement impossible.'); }
  };
  const remove = async (b) => {
    if (!window.confirm(`Supprimer le lot ${b.name} ?`)) return;
    try { await batchService.remove(b._id); await load(); } catch (err) { setError(err.response?.data?.message || 'Suppression impossible.'); }
  };
  if (loading) return <Loading />;

  return (
    <div>
      <div className="page-heading"><div><p>Configuration des produits</p><h1>Lots</h1></div>{user?.role === 'ADMIN' && <button className="button primary" onClick={openCreate}><Plus size={17} /> Nouveau lot</button>}</div>
      {error && <ErrorState message={error} onRetry={load} />}
      {batches.length === 0 ? <EmptyState title="Aucun lot" text="Configurez le premier lot surveillé." /> : (
        <div className="card-grid">{batches.map((b) => (
          <article className="batch-card" key={b._id}>
            <div className="card-head"><span className={`verdict ${normalizeApiValue(b.verdict) === 'conforme' ? 'ok' : 'bad'}`}>{formatApiValue(b.verdict)}</span><span className={b.active ? 'green-text' : 'gray-text'}>{b.active ? 'ACTIF' : 'INACTIF'}</span></div>
            <h2>{b.name}</h2><p>{b.productType}</p><small>Appareil: {b.deviceId}</small>
            <div className="threshold-grid"><div><span>Température</span><strong>{b.minTemp} – {b.maxTemp} °C</strong></div><div><span>Humidité</span><strong>{b.minHum} – {b.maxHum} %</strong></div></div>
            <div className="duration"><span>Hors plage cumulée</span><strong>{Math.floor(b.outOfRangeDurationSec / 60)} min {b.outOfRangeDurationSec % 60} s</strong><div><i style={{ width: `${b.maxOutOfRangeSec > 0 ? Math.min(100, (b.outOfRangeDurationSec / b.maxOutOfRangeSec) * 100) : b.outOfRangeDurationSec > 0 ? 100 : 0}%` }} /></div></div>
            {user?.role === 'ADMIN' && <div className="admin-actions"><button onClick={() => openEdit(b)}>Modifier</button><button className="danger-text" onClick={() => remove(b)}>Supprimer</button></div>}
          </article>
        ))}</div>
      )}
      <Modal title={editing ? 'Modifier le lot' : 'Nouveau lot'} open={modal} onClose={() => setModal(false)}>
        <form onSubmit={submit} className="form-grid">
          <label>Nom du lot<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Type de produit<input value={form.productType} onChange={(e) => setForm({ ...form, productType: e.target.value })} required /></label>
          <label className="full">Appareil<select value={form.deviceId} onChange={(e) => setForm({ ...form, deviceId: e.target.value })} required><option value="">Sélectionner</option>{devices.map((d) => <option key={d._id} value={d.deviceId}>{d.name} — {d.deviceId}</option>)}</select></label>
          {[
            ['minTemp', 'Temp. minimale (°C)', 'number'], ['maxTemp', 'Temp. maximale (°C)', 'number'],
            ['minHum', 'Humidité minimale (%)', 'number'], ['maxHum', 'Humidité maximale (%)', 'number'],
            ['maxOutOfRangeSec', 'Durée maximale hors plage (s)', 'number'],
          ].map(([key, label, type]) => <label key={key}>{label}<input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required /></label>)}
          <label>Statut<select value={form.active ? 'true' : 'false'} onChange={(e) => setForm({ ...form, active: e.target.value === 'true' })}><option value="true">Actif</option><option value="false">Inactif</option></select></label>
          <div className="modal-actions"><button type="button" className="button secondary" onClick={() => setModal(false)}>Annuler</button><button className="button primary">Enregistrer</button></div>
        </form>
      </Modal>
    </div>
  );
}
