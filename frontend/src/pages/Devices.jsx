import React, { useEffect, useState } from 'react';
import { Search, Plus, Zap, Lightbulb } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { deviceService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading, Modal } from '../components/common';
import { formatApiValue, normalizeApiValue } from '../utils/apiValues';

const blank = { deviceId: '', name: '', location: '', ownerId: '' };

export default function Devices() {
  const { user } = useAuth();
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [editing, setEditing] = useState(null);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);

  const load = async () => {
    setLoading(true);
    try { setDevices(await deviceService.list()); setError(''); } catch (err) { setError(err.response?.data?.message || 'API appareils indisponible.'); } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(blank); setEditing(null); setModal(true); };
  const openEdit = (d) => { setForm({ deviceId: d.deviceId, name: d.name, location: d.location || '', ownerId: d.ownerId?._id || d.ownerId || '' }); setEditing(d); setModal(true); };
  const submit = async (e) => {
    e.preventDefault();
    const body = {
      deviceId: form.deviceId.trim(),
      name: form.name.trim(),
      location: form.location.trim(),
      ownerId: form.ownerId.trim() || null,
    };
    if (!body.deviceId || !body.name) return setError('L’identifiant et le nom sont requis.');
    if (!/^[\w-]+$/.test(body.deviceId)) return setError('L’identifiant doit contenir uniquement des lettres, chiffres, tirets ou tirets bas.');
    try {
      if (editing) await deviceService.update(editing._id, body); else await deviceService.create(body);
      setEditing(null); setForm(blank); setModal(false); await load();
    } catch (err) { setError(err.response?.data?.message || 'Modification impossible.'); }
  };
  const remove = async (d) => {
    if (!window.confirm(`Supprimer l’appareil ${d.name} ?`)) return;
    try { await deviceService.remove(d._id); await load(); } catch (err) { setError(err.response?.data?.message || 'Suppression impossible.'); }
  };
  const command = async (d, body) => {
    try { await deviceService.command(d._id, body); await load(); } catch (err) { setError(err.response?.data?.message || 'Commande non autorisée.'); }
  };

  const filtered = devices.filter((d) => (status === 'ALL' || normalizeApiValue(d.status) === status.toLowerCase()) && `${d.name} ${d.deviceId} ${d.location || ''}`.toLowerCase().includes(search.toLowerCase()));
  if (loading) return <Loading />;
  return (
    <div>
      <div className="page-heading"><div><p>Gestion du matériel</p><h1>Appareils</h1></div>{user?.role === 'ADMIN' && <button className="button primary" onClick={openCreate}><Plus size={17} /> Nouvel appareil</button>}</div>
      {error && <ErrorState message={error} onRetry={load} />}
      <div className="toolbar"><div className="search-box"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher un appareil..." /></div><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="ALL">Tous les statuts</option><option value="ONLINE">En ligne</option><option value="OFFLINE">Hors ligne</option></select></div>
      {filtered.length === 0 ? <EmptyState title="Aucun appareil" text="Modifiez les filtres ou créez un appareil." /> : (
        <div className="card-grid">{filtered.map((d) => (
          <article className="device-card" key={d._id}>
            <div className="card-head"><div className={`status-dot ${normalizeApiValue(d.status) === 'online' ? 'online' : 'offline'}`} /><span className={normalizeApiValue(d.status) === 'online' ? 'green-text' : 'gray-text'}>{formatApiValue(d.status)}</span>{d.ownerId && <small>Propriétaire: {d.ownerId?.name || d.ownerId}</small>}</div>
            <h2>{d.name}</h2><p>{d.deviceId}</p><small>{d.location}</small>
            <dl><div><dt>Dernière connexion</dt><dd>{d.lastSeen ? new Date(d.lastSeen).toLocaleString('fr-FR') : 'Inconnue'}</dd></div><div><dt>LED</dt><dd>{formatApiValue(d.ledState)}</dd></div></dl>
            <div className="card-actions"><button className="button success" onClick={() => command(d, { led: 'ON' })}><Lightbulb size={15} /> ON</button><button className="button secondary" onClick={() => command(d, { led: 'OFF' })}>OFF</button>{user?.role === 'ADMIN' && <button className="button warning" title="Spike thermique simulé" onClick={() => command(d, { spike: true })}><Zap size={15} /></button>}</div>
            {user?.role === 'ADMIN' && <div className="admin-actions"><button onClick={() => openEdit(d)}>Modifier</button><button className="danger-text" onClick={() => remove(d)}>Supprimer</button></div>}
          </article>
        ))}</div>
      )}
      <Modal title={editing ? 'Modifier l’appareil' : 'Nouvel appareil'} open={modal} onClose={() => { setEditing(null); setForm(blank); setModal(false); }}>
        <form onSubmit={submit} className="form-grid">
          <label>Identifiant<input value={form.deviceId} onChange={(e) => setForm({ ...form, deviceId: e.target.value })} required disabled={Boolean(editing)} /></label>
          <label>Nom<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
          <label>Emplacement<input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
          <label>Propriétaire (ID)<input value={form.ownerId} onChange={(e) => setForm({ ...form, ownerId: e.target.value })} /></label>
          <div className="modal-actions"><button type="button" className="button secondary" onClick={() => { setEditing(null); setForm(blank); }}>Annuler</button><button className="button primary">Enregistrer</button></div>
        </form>
      </Modal>
    </div>
  );
}
