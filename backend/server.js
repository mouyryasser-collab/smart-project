require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const mqtt = require('mqtt');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', require('./src/routes/auth'));

// MongoDB Atlas
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connecte :', mongoose.connection.name))
  .catch((err) => console.error('Erreur MongoDB :', err.message));

// MQTT (TLS 8883)
const client = mqtt.connect(`mqtts://${process.env.MQTT_HOST}:${process.env.MQTT_PORT}`, {
  username: process.env.MQTT_USER,
  password: process.env.MQTT_PASS,
});

client.on('connect', () => {
  console.log('MQTT connecte');
  client.subscribe('coldchain/test', (err) => {
    if (err) return console.error('Erreur subscribe :', err.message);
    client.publish('coldchain/test', 'hello cold chain');
  });
});

client.on('message', (topic, message) => {
  console.log('Message recu', topic, ':', message.toString());
});

client.on('error', (err) => console.error('Erreur MQTT :', err.message));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));