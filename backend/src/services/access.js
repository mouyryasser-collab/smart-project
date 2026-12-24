const Device = require('../models/Device');

// filtre : ADMIN voit tout, USER seulement ses devices
exports.deviceFilter = async (user) => {
  if (user.role === 'ADMIN') return {};
  const ids = await Device.find({ ownerId: user._id }).distinct('deviceId');
  return { deviceId: { $in: ids } };
};
