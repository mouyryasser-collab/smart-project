import React from 'react';
import { AlertCircle, RefreshCcw } from 'lucide-react';

export function Loading({ label = 'Chargement...' }) {
  return <div className="loading"><span className="spinner" />{label}</div>;
}

export function ErrorState({ message = 'Une erreur est survenue.', onRetry }) {
  return (
    <div className="error-state">
      <AlertCircle size={28} />
      <div><strong>Erreur de connexion</strong><p>{message}</p></div>
      {onRetry && <button className="button secondary" onClick={onRetry}><RefreshCcw size={16} /> Réessayer</button>}
    </div>
  );
}

export function EmptyState({ title = 'Aucune donnée', text = 'Les données apparaîtront ici.' }) {
  return <div className="empty-state"><div><strong>{title}</strong><p>{text}</p></div></div>;
}

export function Modal({ title, open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-header"><h2>{title}</h2><button type="button" onClick={onClose} aria-label="Fermer">×</button></div>
        {children}
      </div>
    </div>
  );
}
