const path = require('path');
const { createRequire } = require('module');

// utiliser les packages installes dans backend/
const backendRequire = createRequire(path.join(__dirname, '../backend/package.json'));
backendRequire('dotenv').config({ path: path.join(__dirname, '../backend/.env') });
const mongoose = backendRequire('mongoose');
const User = require('../backend/src/models/User');

async function seed() {
  const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('ADMIN_EMAIL ou ADMIN_PASSWORD manquant dans .env');
  }

  await mongoose.connect(MONGO_URI);

  const exists = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (exists) {
    console.log('ADMIN existe deja');
  } else {
    await User.create({
      name: 'Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'ADMIN',
    });
    console.log('ADMIN cree :', ADMIN_EMAIL);
  }
}

seed()
  .catch((err) => {
    console.error('Erreur seed :', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());