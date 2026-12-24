const router = require('express').Router();
const User = require('../models/User');
const Device = require('../models/Device');
const audit = require('../services/audit');
const { protect, allow } = require('../middleware/auth');

router.use(protect, allow('ADMIN'));

const pick = (body = {}) => {
  const data = {};
  for (const key of ['name', 'email', 'password', 'role']) {
    if (typeof body[key] === 'string' && body[key]) data[key] = body[key];
  }
  return data;
};

router.get('/', async (req, res) => res.json(await User.find().sort({ createdAt: -1 })));

router.post('/', async (req, res) => {
  const user = await User.create(pick(req.body));
  await audit(req, 'USER_CREATE', { email: user.email, role: user.role });
  res.status(201).json(user);
});

router.put('/:id', async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  const data = pick(req.body);
  if (user.id === req.user.id && data.role && data.role !== 'ADMIN') {
    return res.status(400).json({ message: 'Impossible de retirer votre role ADMIN' });
  }
  user.set(data);
  await user.save();
  await audit(req, 'USER_UPDATE', { email: user.email, fields: Object.keys(data) });
  res.json(user);
});

router.delete('/:id', async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'Impossible de supprimer votre compte' });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
  await Device.updateMany({ ownerId: user._id }, { ownerId: null });
  await audit(req, 'USER_DELETE', { email: user.email });
  res.json({ message: 'Utilisateur supprime' });
});

module.exports = router;
