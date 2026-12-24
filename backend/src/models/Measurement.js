const mongoose = require('mongoose');

const measurementSchema = new mongoose.Schema({
  deviceId: { type: String, required: true },
  batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', default: null },
  temperature: { type: Number, required: true },
  humidity: { type: Number, required: true, min: 0, max: 100 },
  source: { type: String, enum: ['real', 'simulated'], required: true },
  timestamp: { type: Date, required: true, default: Date.now },
  inRange: { type: Boolean, default: true },
});

measurementSchema.index({ deviceId: 1, timestamp: -1 });
measurementSchema.index({ batchId: 1, timestamp: -1 });
// retention : suppression automatique apres 90 jours
measurementSchema.index({ timestamp: 1 }, { expireAfterSeconds: 90 * 24 * 3600 });

module.exports = mongoose.model('Measurement', measurementSchema);