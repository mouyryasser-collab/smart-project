module.exports = (err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Valeur deja utilisee' });
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'JSON invalide' });
  console.error(err);
  res.status(500).json({ message: 'Erreur serveur' });
};
