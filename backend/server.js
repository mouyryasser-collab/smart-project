require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const mqttService = require('./src/mqtt');

const app = express();
app.use(cors());
app.use(express.json({ limit: '20kb' }));

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/users', require('./src/routes/users'));
app.use('/api/devices', require('./src/routes/devices'));
app.use('/api/batches', require('./src/routes/batches'));
app.use('/api', require('./src/routes/data'));
app.use(require('./src/middleware/error'));

const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connecte :', mongoose.connection.name);
    mqttService.start();
    app.listen(PORT, () => console.log(`Serveur sur http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Erreur MongoDB :', err.message);
    process.exit(1);
  });
