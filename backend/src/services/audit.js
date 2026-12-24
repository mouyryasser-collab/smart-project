const AuditLog = require('../models/AuditLog');

module.exports = (req, action, details) =>
  AuditLog.create({ action, userId: req.user._id, role: req.user.role, details });
