const router = require('express').Router();
const Batch = require('../models/Batch');
const Device = require('../models/Device');
const audit = require('../services/audit');
const { deviceFilter } = require('../services/access');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

const FIELDS = ['name', 'productType', 'deviceId', 'minTemp', 'maxTemp', 'minHum', 'maxHum', 'maxOutOfRangeSec', 'active'];
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined && body[k] !== '').map((k) => [k, body[k]]));

async function check(batch) {
  await batch.validate();
  if (batch.minTemp >= batch.maxTemp || batch.minHum >= batch.maxHum) return 'Le minimum doit etre inferieur au maximum';
  if (!(await Device.exists({ deviceId: batch.deviceId }))) return 'Device inconnu';
  return null;
}

router.get('/', async (req, res) => {
  res.json(await Batch.find(await deviceFilter(req.user)).sort({ createdAt: -1 }));
});

router.post('/', allow('ADMIN'), async (req, res) => {
  const batch = new Batch(pick(req.body));
  const error = await check(batch);
  if (error) return res.status(400).json({ message: error });
  await batch.save();
  await audit(req, 'BATCH_CREATE', { name: batch.name });
  res.status(201).json(batch);
});

router.put('/:id', allow('ADMIN'), async (req, res) => {
  const batch = await Batch.findById(req.params.id);
  if (!batch) return res.status(404).json({ message: 'Lot introuvable' });
  batch.set(pick(req.body));
  const error = await check(batch);
  if (error) return res.status(400).json({ message: error });
  await batch.save();
  await audit(req, 'BATCH_UPDATE', { name: batch.name, changes: pick(req.body) });
  res.json(batch);
});

router.delete('/:id', allow('ADMIN'), async (req, res) => {
  const batch = await Batch.findByIdAndDelete(req.params.id);
  if (!batch) return res.status(404).json({ message: 'Lot introuvable' });
  await audit(req, 'BATCH_DELETE', { name: batch.name });
  res.json({ message: 'Lot supprime' });
});

module.exports = router;
