import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { userService } from '../services/resourceService';
import { EmptyState, ErrorState, Loading, Modal } from '../components/common';

const blank = { name: '', email: '', password: '', role: 'USER' };

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);

  const load = async () => { setLoading(true); try { setUsers(await userService.list()); setError(''); } catch (err) { setError(err.response?.data?.message || 'API utilisateurs indisponible.'); } finally { setLoading(false); } };
  useEffect(() => { load(); }, []);
  const openCreate = () => { setEditing(null); setForm(blank); setModal(true); };
  const openEdit = (u) => { setEditing(u); setForm({ name: u.name, email: u.email, password: '', role: u.role }); setModal(true); };
  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || (!editing && !form.password)) return setError('Nom, e-mail et mot de passe sont requis.');
    try {
      if (editing) await userService.update(editing._id, { name: form.name, email: form.email, role: form.role, ...(form.password ? { password: form.password } : {}) });
      else await userService.create(form);
      setModal(false); await load();
    } catch (err) { setError(err.response?.data?.message || 'Enregistrement impossible.'); }
  };
  const remove = async (u) => { if (!window.confirm(`Supprimer ${u.name} ?`)) return; try { await userService.remove(u._id); await load(); } catch (err) { setError(err.response?.data?.message || 'Suppression impossible.'); } };
  if (loading) return <Loading />;
  return (
    <div>
      <div className="page-heading"><div><p>Administration</p><h1>Utilisateurs</h1></div><button className="button primary" onClick={openCreate}><Plus size={17} /> Nouvel utilisateur</button></div>
      {error && <ErrorState message={error} onRetry={load} />}
      {users.length === 0 ? <EmptyState title="Aucun utilisateur" /> : <div className="table-wrap panel"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Actions</th></tr></thead><tbody>{users.map((u) => <tr key={u._id}><td><strong>{u.name}</strong></td><td>{u.email}</td><td><span className={`role-badge ${u.role.toLowerCase()}`}>{u.role}</span></td><td><button className="table-action" onClick={() => openEdit(u)}>Modifier</button><button className="table-action danger-text" onClick={() => remove(u)}>Supprimer</button></td></tr>)}</tbody></table></div>}
      <Modal title={editing ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'} open={modal} onClose={() => setModal(false)}>
        <form onSubmit={submit} className="form-grid"><label>Nom<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label><label>E-mail<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label><label>{editing ? 'Nouveau mot de passe (optionnel)' : 'Mot de passe'}<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required={!editing} /></label><label>Rôle<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}><option value="USER">USER</option><option value="ADMIN">ADMIN</option></select></label><div className="modal-actions"><button type="button" className="button secondary" onClick={() => setModal(false)}>Annuler</button><button className="button primary">Enregistrer</button></div></form>
      </Modal>
    </div>
  );
}
