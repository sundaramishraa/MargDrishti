const AuditLog = require('../models/AuditLog');
exports.audit = (user, action, target, meta) =>
  AuditLog.create({ actor: user?._id, actorName: user?.name, role: user?.role, action, target, meta }).catch(e => console.error('audit failed', e.message));
