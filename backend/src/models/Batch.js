const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    productType: { type: String, required: true, trim: true },
    deviceId: { type: String, required: true, index: true },
    minTemp: { type: Number, required: true },
    maxTemp: { type: Number, required: true },
    minHum: { type: Number, required: true, min: 0, max: 100 },
    maxHum: { type: Number, required: true, min: 0, max: 100 },
    maxOutOfRangeSec: { type: Number, required: true, min: 0 },
    outOfRangeDurationSec: { type: Number, default: 0 },
    verdict: { type: String, enum: ['CONFORME', 'NON CONFORME'], default: 'CONFORME' },
    active: { type: Boolean, default: true },
    lastMeasureAt: { type: Date },
    lastOutOfRange: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Batch', batchSchema);