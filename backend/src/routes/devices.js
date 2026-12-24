const router = require('express').Router();
const Device = require('../models/Device');
const Batch = require('../models/Batch');
const audit = require('../services/audit');
const mqttService = require('../mqtt');
const { protect, allow } = require('../middleware/auth');

router.use(protect);

// status, ledState et lastSeen viennent uniquement de l'ESP32
const pick = (body = {}) => {
  const data = {};
  for (const key of ['deviceId', 'name', 'location']) {
    if (typeof body[key] === 'string') data[key] = body[key].trim();
  }
  if (body.ownerId !== undefined) data.ownerId = body.ownerId || null;
  return data;
};

router.get('/', async (req, res) => {
  const filter = req.user.role === 'ADMIN' ? {} : { ownerId: req.user._id };
  res.json(await Device.find(filter).sort({ deviceId: 1 }));
});

router.post('/', allow('ADMIN'), async (req, res) => {
  const data = pick(req.body);
  if (data.deviceId && !/^[\w-]+$/.test(data.deviceId)) {
    return res.status(400).json({ message: 'deviceId : lettres, chiffres, - et _ uniquement' });
  }
  const device = await Device.create(data);
  await audit(req, 'DEVICE_CREATE', { deviceId: device.deviceId });
  res.status(201).json(device);
});

router.put('/:id', allow('ADMIN'), async (req, res) => {
  const data = pick(req.body);
  delete data.deviceId; // identifiant non modifiable
  const device = await Device.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after', runValidators: true });
  if (!device) return res.status(404).json({ message: 'Device introuvable' });
  await audit(req, 'DEVICE_UPDATE', { deviceId: device.deviceId });
  res.json(device);
});

router.delete('/:id', allow('ADMIN'), async (req, res) => {
  const device = await Device.findByIdAndDelete(req.params.id);
  if (!device) return res.status(404).json({ message: 'Device introuvable' });
  await Batch.updateMany({ deviceId: device.deviceId }, { active: false });
  await audit(req, 'DEVICE_DELETE', { deviceId: device.deviceId });
  res.json({ message: 'Device supprime' });
});

router.post('/:id/command', async (req, res) => {
  const device = await Device.findById(req.params.id);
  if (!device) return res.status(404).json({ message: 'Device introuvable' });
  if (req.user.role !== 'ADMIN' && String(device.ownerId) !== req.user.id) {
    return res.status(403).json({ message: 'Acces interdit' });
  }
  const { led, spike } = req.body || {};
  const command = {};
  if (led === 'ON' || led === 'OFF') command.led = led;
  if (typeof spike === 'boolean') command.spike = spike;
  if (!Object.keys(command).length) return res.status(400).json({ message: 'Commande invalide' });
  if (!mqttService.sendCommand(device.deviceId, command)) {
    return res.status(503).json({ message: 'Broker MQTT indisponible' });
  }
  await audit(req, 'DEVICE_COMMAND', { deviceId: device.deviceId, ...command });
  res.status(202).json({ message: 'Commande envoyee', command });
});

module.exports = router;
