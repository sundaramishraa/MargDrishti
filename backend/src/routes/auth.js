const router = require('express').Router();
const bcrypt = require('bcryptjs');
const cfg = require('../config');
const { z } = require('zod');
const User = require('../models/User');
const { sign, requireAuth } = require('../middleware/auth');
const { limiter, wrap, parse } = require('../middleware/common');
const { audit } = require('../utils/audit');
const math = require('../utils/mathChallenge');
const DUMMY = bcrypt.hashSync('dummy-password', 10);
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role, assignedWards: u.assignedWards, assignedZones: u.assignedZones });

// 1) Browser asks for a question. The answer is stored only in the server-side session.
router.get('/challenge', limiter(15, 40), (req, res) => {
  const { question, answer } = math.generate();
  req.session.math = { answer, exp: Date.now() + cfg.captcha.ttlMs };
  res.set('Cache-Control', 'no-store').json({ question, expiresInSeconds: cfg.captcha.ttlMs / 1000 });
});

// 2) Login requires the answer first (cheap check), then the credentials.
router.post('/login', limiter(15, 10, 'Too many login attempts. Try again in 15 minutes.'), wrap(async (req, res) => {
  const { email, password, answer } = parse(z.object({ email: z.string().email(), password: z.string().min(1).max(200), answer: z.union([z.string(), z.number()]) }), req.body);
  if (!math.verify(req.session, answer)) return res.status(400).json({ error: 'Incorrect or expired answer to the security question. A new question has been prepared.', code: 'CAPTCHA' });
  const u = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
  const ok = await bcrypt.compare(password, u ? u.passwordHash : DUMMY);
  if (!u || !ok || !u.active) return res.status(401).json({ error: 'Invalid email or password', code: 'CREDENTIALS' });
  req.session.regenerate((err) => { // fresh session id on login prevents session fixation
    if (err) return res.status(500).json({ error: 'Could not start a session' });
    req.session.userId = String(u._id); req.session.role = u.role;
    req.session.save(() => { audit(u, 'login', u.email); res.json({ token: sign(u, req.sessionID), user: publicUser(u) }); });
  });
}));

router.get('/me', requireAuth(), (req, res) => res.json(publicUser(req.user)));
router.post('/logout', (req, res) => {
  const finish = () => res.clearCookie('md.sid').json({ ok: true });
  req.session ? req.session.destroy(finish) : finish();
});
module.exports = router;
