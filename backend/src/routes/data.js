const router = require('express').Router();
const mongoose = require('mongoose');
const Measurement = require('../models/Measurement');
const Alert = require('../models/Alert');
const AuditLog = require('../models/AuditLog');
const Batch = require('../models/Batch');
const audit = require('../services/audit');
const { deviceFilter } = require('../services/access');
const { protect, allow } = require('../middleware/auth');

router.get('/measurements', protect, async (req, res) => {
  const { deviceId, batchId, from, to } = req.query;
  const conditions = [await deviceFilter(req.user)];
  if (typeof deviceId === 'string' && deviceId) conditions.push({ deviceId });
  if (typeof batchId === 'string' && batchId) conditions.push({ batchId });
  if (from) conditions.push({ timestamp: { $gte: new Date(from) } });
  if (to) conditions.push({ timestamp: { $lte: new Date(to) } });
  const list = await Measurement.find({ $and: conditions }).sort({ timestamp: -1 }).limit(1000);
  res.json(list.reverse()); // ordre chronologique
});

router.get('/measurements/stats', protect, async (req, res) => {
  const { batchId } = req.query;
  if (!mongoose.isValidObjectId(batchId)) return res.status(400).json({ message: 'batchId invalide' });
  const batch = await Batch.findOne({ $and: [{ _id: batchId }, await deviceFilter(req.user)] });
  if (!batch) return res.status(404).json({ message: 'Lot introuvable' });
  const [stats] = await Measurement.aggregate([
    { $match: { batchId: batch._id } },
    {
      $group: {
        _id: null,
        avgTemp: { $avg: '$temperature' },
        minTemp: { $min: '$temperature' },
        maxTemp: { $max: '$temperature' },
        avgHum: { $avg: '$humidity' },
        count: { $sum: 1 },
      },
    },
    { $project: { _id: 0 } },
  ]);
  res.json(stats || { avgTemp: null, minTemp: null, maxTemp: null, avgHum: null, count: 0 });
});

router.get('/alerts', protect, async (req, res) => {
  res.json(await Alert.find(await deviceFilter(req.user)).sort({ createdAt: -1 }).limit(200));
});

router.patch('/alerts/:id/ack', protect, async (req, res) => {
  const alert = await Alert.findOneAndUpdate(
    { $and: [{ _id: req.params.id }, await deviceFilter(req.user)] },
    { acknowledged: true },
    { returnDocument: 'after' }
  );
  if (!alert) return res.status(404).json({ message: 'Alerte introuvable' });
  await audit(req, 'ALERT_ACK', { alertId: alert.id });
  res.json(alert);
});

router.get('/audit-logs', protect, allow('ADMIN'), async (req, res) => {
  res.json(await AuditLog.find().sort({ createdAt: -1 }).limit(200));
});

module.exports = router;
