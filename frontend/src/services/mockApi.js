const wait = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms));

const devices = [
  { _id: 'dev-1', deviceId: 'KIT-ESP32-06B-01', name: 'Chambre froide principale', location: 'Réserve A', ownerId: 'user-1', status: 'ONLINE', ledState: 'ON', lastSeen: new Date().toISOString() },
  { _id: 'dev-2', deviceId: 'KIT-ESP32-06B-02', name: 'Camion frigorifique 02', location: 'Véhicule B', ownerId: 'user-2', status: 'ONLINE', ledState: 'OFF', lastSeen: new Date().toISOString() },
  { _id: 'dev-3', deviceId: 'KIT-ESP32-06B-03', name: 'Chambre de transit', location: 'Zone C', ownerId: 'user-1', status: 'OFFLINE', ledState: 'OFF', lastSeen: new Date(Date.now() - 19 * 60000).toISOString() },
];

const batches = [
  { _id: 'batch-1', name: 'LOT-2601-A', productType: 'Produits laitiers', deviceId: 'KIT-ESP32-06B-01', minTemp: 2, maxTemp: 8, minHum: 40, maxHum: 75, maxOutOfRangeSec: 600, outOfRangeDurationSec: 120, verdict: 'CONFORME', active: true },
  { _id: 'batch-2', name: 'LOT-2601-B', productType: 'Vaccins', deviceId: 'KIT-ESP32-06B-02', minTemp: 2, maxTemp: 6, minHum: 30, maxHum: 70, maxOutOfRangeSec: 300, outOfRangeDurationSec: 420, verdict: 'NON CONFORME', active: true },
  { _id: 'batch-3', name: 'LOT-2512-C', productType: 'Poissons surgelés', deviceId: 'KIT-ESP32-06B-03', minTemp: -22, maxTemp: -18, minHum: 25, maxHum: 60, maxOutOfRangeSec: 900, outOfRangeDurationSec: 0, verdict: 'CONFORME', active: false },
];

const users = [
  { _id: 'user-1', name: 'Administrateur', email: 'admin@coldchain.local', role: 'ADMIN' },
  { _id: 'user-2', name: 'Utilisateur terrain', email: 'user@coldchain.local', role: 'USER' },
];

const alerts = [
  { _id: 'alert-1', type: 'TEMPÉRATURE', message: 'Température hors seuil sur LOT-2601-B', severity: 'CRITICAL', deviceId: 'KIT-ESP32-06B-02', batchId: 'batch-2', acknowledged: false, createdAt: new Date(Date.now() - 8 * 60000).toISOString() },
  { _id: 'alert-2', type: 'HUMIDITÉ', message: 'Humidité proche de la limite maximale', severity: 'WARNING', deviceId: 'KIT-ESP32-06B-01', batchId: 'batch-1', acknowledged: false, createdAt: new Date(Date.now() - 34 * 60000).toISOString() },
  { _id: 'alert-3', type: 'CONNECTIVITÉ', message: 'Absence de données détectée', severity: 'INFO', deviceId: 'KIT-ESP32-06B-03', batchId: 'batch-3', acknowledged: true, createdAt: new Date(Date.now() - 95 * 60000).toISOString() },
];

export const generateMeasurements = (count = 48) => {
  const now = Date.now();
  return Array.from({ length: count }, (_, i) => {
    const temperature = 5.2 + Math.sin(i / 4) * 1.1 + (i > 36 ? 2.4 : 0);
    const humidity = 58 + Math.cos(i / 5) * 6;
    return {
      _id: `m-${i}`,
      temperature: Number(temperature.toFixed(1)),
      humidity: Number(humidity.toFixed(1)),
      source: i % 9 === 0 ? 'SIMULATED' : 'REAL',
      timestamp: new Date(now - (count - i) * 30 * 60000).toISOString(),
      inRange: temperature >= 2 && temperature <= 8 && humidity >= 40 && humidity <= 75,
      deviceId: i % 3 === 0 ? 'KIT-ESP32-06B-02' : 'KIT-ESP32-06B-01',
      batchId: i % 3 === 0 ? 'batch-2' : 'batch-1',
    };
  });
};

export const mockApi = {
  async login(body) {
    await wait();
    if (!body.email || !body.password) throw { response: { status: 400, data: { message: 'Email et mot de passe requis' } } };
    const role = body.email.toLowerCase().includes('admin') ? 'ADMIN' : 'USER';
    return { token: 'mock-jwt-token', user: role === 'ADMIN' ? users[0] : users[1] };
  },
  me: async () => (await wait(), users[0]),
  devices: async () => (await wait(), structuredClone(devices)),
  batches: async () => (await wait(), structuredClone(batches)),
  measurements: async () => (await wait(), generateMeasurements()),
  alerts: async () => (await wait(), structuredClone(alerts)),
  users: async () => (await wait(), structuredClone(users)),
  auditLogs: async () => (await wait(), [
    { _id: 'log-1', action: 'USER_LOGIN', userId: 'user-1', role: 'ADMIN', details: 'Connexion réussie', createdAt: new Date(Date.now() - 20 * 60000).toISOString() },
    { _id: 'log-2', action: 'LED_COMMAND', userId: 'user-1', role: 'ADMIN', details: 'LED ON sur KIT-ESP32-06B-01', createdAt: new Date(Date.now() - 55 * 60000).toISOString() },
  ]),
};
