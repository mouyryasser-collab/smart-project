const Batch = require('../models/Batch');
const Measurement = require('../models/Measurement');
const Alert = require('../models/Alert');

const MAX_GAP_SEC = 30; // au-dela, la coupure n'est pas comptee

// calcul pur : duree cumulee hors plage et verdict
function evaluate(batch, { temperature, humidity }, now) {
  const inRange =
    temperature >= batch.minTemp && temperature <= batch.maxTemp &&
    humidity >= batch.minHum && humidity <= batch.maxHum;

  let duration = batch.outOfRangeDurationSec || 0;
  if (batch.lastOutOfRange && batch.lastMeasureAt) {
    const gap = (now - batch.lastMeasureAt) / 1000;
    if (gap > 0 && gap <= MAX_GAP_SEC) duration += gap;
  }
  duration = Math.round(duration);
  // un lot NON CONFORME le reste
  const verdict = batch.verdict === 'NON CONFORME' || duration > batch.maxOutOfRangeSec ? 'NON CONFORME' : 'CONFORME';
  return { inRange, duration, verdict };
}

async function processMeasurement(deviceId, data) {
  const batches = await Batch.find({ deviceId, active: true });
  if (!batches.length) return Measurement.create({ deviceId, ...data });

  for (const batch of batches) {
    const { inRange, duration, verdict } = evaluate(batch, data, data.timestamp);
    await Measurement.create({ deviceId, batchId: batch._id, inRange, ...data });

    const base = { deviceId, batchId: batch._id };
    if (!inRange && !batch.lastOutOfRange) {
      await Alert.create({
        ...base,
        type: 'THRESHOLD',
        severity: 'warning',
        message: `${batch.name} : hors plage (${data.temperature} C, ${data.humidity} %)`,
      });
    }
    if (verdict === 'NON CONFORME' && batch.verdict === 'CONFORME') {
      await Alert.create({ ...base, type: 'NON_CONFORME', severity: 'critical', message: `${batch.name} : lot NON CONFORME` });
    }
    batch.set({ outOfRangeDurationSec: duration, verdict, lastOutOfRange: !inRange, lastMeasureAt: data.timestamp });
    await batch.save();
  }
}

module.exports = { evaluate, processMeasurement };
