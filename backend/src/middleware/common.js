const multer = require('multer');
const rateLimit = require('express-rate-limit');
const cfg = require('../config');
exports.upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: cfg.maxVideoBytes, files: 10 } });
exports.limiter = (windowMin, max, msg = 'Too many requests, please try again later') =>
  rateLimit({ windowMs: windowMin * 60000, limit: max, standardHeaders: true, legacyHeaders: false, message: { error: msg } });
exports.wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
exports.parse = (schema, data) => {
  const r = schema.safeParse(data);
  if (!r.success) { const e = new Error(r.error.issues.map(i => `${i.path.join('.')}: ${i.message}`).join('; ')); e.status = 400; throw e; }
  return r.data;
};
exports.errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'File too large' });
  if (err.name === 'MulterError') return res.status(400).json({ error: err.message });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
};
