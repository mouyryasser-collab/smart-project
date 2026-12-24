const mongoose = require('mongoose');

const deviceSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    location: { type: String, trim: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    status: { type: String, enum: ['online', 'offline'], default: 'offline' },
    ledState: { type: String, enum: ['ON', 'OFF'], default: 'OFF' },
    lastSeen: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Device', deviceSchema);