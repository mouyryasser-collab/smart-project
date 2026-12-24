const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['THRESHOLD', 'OFFLINE', 'NON_CONFORME'], required: true },
    message: { type: String, required: true },
    severity: { type: String, enum: ['info', 'warning', 'critical'], default: 'warning' },
    deviceId: { type: String, required: true },
    batchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Batch', default: null },
    acknowledged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

alertSchema.index({ deviceId: 1, createdAt: -1 });

module.exports = mongoose.model('Alert', alertSchema);