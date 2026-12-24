export const normalizeApiValue = (value) =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';

export const formatApiValue = (value) => normalizeApiValue(value).toUpperCase() || 'INCONNU';

export const getSourcePresentation = (source) => {
  const value = normalizeApiValue(source);
  if (value === 'real') return { label: 'REAL', className: 'real' };
  if (value === 'simulated') return { label: 'SIMULATED', className: 'simulated' };
  return { label: formatApiValue(source), className: 'unknown' };
};

export const getAlertTypeLabel = (type) => ({
  threshold: 'Dépassement de seuil',
  offline: 'Appareil hors ligne',
  non_conforme: 'Lot non conforme',
}[normalizeApiValue(type)] || formatApiValue(type));
