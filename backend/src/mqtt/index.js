const mqtt = require('mqtt');
const Device = require('../models/Device');
const Alert = require('../models/Alert');
const { processMeasurement } = require('../services/coldchain');

const PREFIX = 'kit-esp32/06/B/team06b';
let client;
let queue = Promise.resolve(); // traiter les messages un par un

async function handle(topic, payload) {
  const [deviceId, channel] = topic.slice(PREFIX.length + 1).split('/');
  const device = await Device.findOne({ deviceId });
  if (!device) return console.warn('Device non enregistre :', deviceId);
  const data = JSON.parse(payload.toString());

  if (channel === 'status') {
    if (!['online', 'offline'].includes(data.status)) return;
    if (data.status === 'offline' && device.status === 'online') {
      await Alert.create({ type: 'OFFLINE', severity: 'critical', deviceId, message: `${device.name} est hors ligne` });
    }
    device.status = data.status;
    if (data.status === 'online') device.lastSeen = new Date();
    return device.save();
  }

  const { temperature, humidity, source, led } = data;
  const valid =
    Number.isFinite(temperature) && temperature >= -40 && temperature <= 85 &&
    Number.isFinite(humidity) && humidity >= 0 && humidity <= 100 &&
    ['real', 'simulated'].includes(source);
  if (!valid) return console.warn('Mesure invalide de', deviceId);

  device.set({ status: 'online', lastSeen: new Date() });
  if (led === 'ON' || led === 'OFF') device.ledState = led;
  await device.save();
  await processMeasurement(deviceId, { temperature, humidity, source, timestamp: new Date() });
}

exports.start = () => {
  client = mqtt.connect(`mqtts://${process.env.MQTT_HOST}:${process.env.MQTT_PORT}`, {
    username: process.env.MQTT_USER,
    password: process.env.MQTT_PASS,
  });
  client.on('connect', () => {
    console.log('MQTT connecte');
    client.subscribe([`${PREFIX}/+/telemetry`, `${PREFIX}/+/status`], { qos: 1 }, (err) => {
      if (err) console.error('Erreur subscribe :', err.message);
    });
  });
  client.on('message', (topic, payload) => {
    queue = queue.then(() => handle(topic, payload)).catch((err) => console.error('Erreur message :', err.message));
  });
  client.on('error', (err) => console.error('Erreur MQTT :', err.message));
};

exports.sendCommand = (deviceId, command) => {
  if (!client?.connected) return false;
  client.publish(`${PREFIX}/${deviceId}/command`, JSON.stringify(command), { qos: 1 });
  return true;
};
