// Authentication = signed JWT (Authorization header) AND a live server-side session (httpOnly cookie).
// The JWT carries a hash of the session id, so a stolen token is useless without the matching cookie,
// and logging out (destroying the session) invalidates the token immediately.
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const cfg = require('../config');
const User = require('../models/User');
const sidHash = (sid) => crypto.createHash('sha256').update(sid).digest('hex').slice(0, 24);
exports.sign = (u, sessionId) => jwt.sign({ sub: String(u._id), role: u.role, sid: sidHash(sessionId) }, cfg.jwtSecret, { expiresIn: '8h' });
exports.requireAuth = (...roles) => async (req, res, next) => {
  try {
    const h = req.headers.authorization || '';
    if (!h.startsWith('Bearer ')) return res.status(401).json({ error: 'Authentication required' });
    const p = jwt.verify(h.slice(7), cfg.jwtSecret);
    if (!p.sub || p.purpose) return res.status(401).json({ error: 'Invalid token' });
    if (!req.session?.userId || req.session.userId !== p.sub || p.sid !== sidHash(req.sessionID)) return res.status(401).json({ error: 'Session expired. Please sign in again.' });
    const u = await User.findById(p.sub);
    if (!u || !u.active) return res.status(401).json({ error: 'Account unavailable' });
    if (roles.length && !roles.includes(u.role)) return res.status(403).json({ error: 'Not permitted for your role' });
    req.user = u; next();
  } catch { res.status(401).json({ error: 'Invalid or expired session' }); }
};
