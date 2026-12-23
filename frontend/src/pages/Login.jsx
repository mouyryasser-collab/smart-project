import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ThermometerSnowflake } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { mockEnabled } from '../services/api';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) return setError('Veuillez renseigner tous les champs.');
    setBusy(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Impossible de contacter l’API. Vérifiez la connexion au serveur.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand"><ThermometerSnowflake size={34} /><div><strong>Smart Cold Chain</strong><span>Monitoring frigorifique</span></div></div>
        {mockEnabled && <div className="info-banner">Mode démonstration — données simulées</div>}
        <h1>Connexion</h1>
        {error && <div className="form-error">{error}</div>}
        <label>Adresse e-mail<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nom@exemple.fr" /></label>
        <label>Mot de passe<input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" /></label>
        <button className="button primary wide" disabled={busy}>{busy ? 'Connexion...' : 'Se connecter'}</button>
      </form>
    </div>
  );
}
