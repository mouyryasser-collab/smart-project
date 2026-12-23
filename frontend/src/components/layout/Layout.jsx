import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Activity, AlertTriangle, ClipboardList, LayoutDashboard, LogOut, Menu, Package, ThermometerSnowflake, UserCog, Users } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { mockEnabled } from '../../services/api';

const links = [
  { to: '/', label: 'Tableau de bord', icon: LayoutDashboard },
  { to: '/devices', label: 'Appareils', icon: Activity },
  { to: '/batches', label: 'Lots', icon: Package },
  { to: '/measurements', label: 'Mesures', icon: ThermometerSnowflake },
  { to: '/alerts', label: 'Alertes', icon: AlertTriangle },
];

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const adminLinks = user?.role === 'ADMIN'
    ? [
        { to: '/users', label: 'Utilisateurs', icon: Users },
        { to: '/audit-logs', label: 'Journaux', icon: ClipboardList },
      ]
    : [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <ThermometerSnowflake size={25} />
          <span>Cold Chain</span>
        </div>
        <nav>
          {[...links, ...adminLinks].map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/'} onClick={() => setOpen(false)} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <Icon size={18} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="avatar">{user?.name?.charAt(0) || 'U'}</div>
          <div><strong>{user?.name}</strong><small>{user?.role}</small></div>
          <button aria-label="Se déconnecter" onClick={handleLogout}><LogOut size={17} /></button>
        </div>
      </aside>
      {open && <button className="sidebar-backdrop" aria-label="Fermer le menu" onClick={() => setOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <button className="menu-button" aria-label="Ouvrir le menu" onClick={() => setOpen(true)}><Menu size={22} /></button>
          <div>
            {mockEnabled && <span className="mock-badge">DONNÉES SIMULÉES</span>}
            <span className="live-dot" /> Système opérationnel
          </div>
          <UserCog size={18} />
        </header>
        <div className="content"><Outlet /></div>
      </main>
    </div>
  );
}
