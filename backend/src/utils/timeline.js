const cfg = require('../config');
exports.push = (c, status, note, by, isPublic = true) => {
  if (status) c.status = status;
  c.timeline.push({ status: status || c.status, note, by, public: isPublic, at: new Date() });
};
exports.dueDate = (severity, from = new Date()) => new Date(from.getTime() + (cfg.slaDays[severity] || 15) * 86400000);
