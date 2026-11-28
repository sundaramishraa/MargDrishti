const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cors = require('cors');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const cfg = require('./config');
const { limiter, errorHandler } = require('./middleware/common');

function createApp({ sessionStore } = {}) {
const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // uploads are shown on the frontend origin
app.use(cors({ origin: cfg.corsOrigins, credentials: true }));
app.use(session({ name: 'md.sid', secret: cfg.sessionSecret, resave: false, saveUninitialized: false, store: sessionStore,
  cookie: { httpOnly: true, sameSite: cfg.cookieSameSite, secure: cfg.isProd, maxAge: cfg.sessionMaxAgeMs } }));
app.use('/api/inspector/survey/submit', express.json({ limit: '25mb' }));
app.use(express.json({ limit: '200kb' }));
// Strip Mongo operators ($, .) from any user-supplied keys (NoSQL-injection guard).
const clean = (o) => { if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (k.startsWith('$') || k.includes('.')) delete o[k]; else clean(o[k]); } };
app.use((req, _res, next) => { clean(req.body); clean(req.params); clean(req.query); next(); });
app.use('/api', limiter(1, 300));

app.use('/uploads', express.static(cfg.uploadsDir, { index: false, dotfiles: 'deny', setHeaders: (r) => r.setHeader('X-Content-Type-Options', 'nosniff') }));
app.get('/api/health', (_q, r) => r.json({ ok: true, db: mongoose.connection.readyState === 1 }));
app.use('/api/complaints', require('./routes/citizen'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/inspector', require('./routes/inspector'));
app.use('/api/ward', require('./routes/ward'));
app.use('/api', require('./routes/public'));
app.use((_q, r) => r.status(404).json({ error: 'Not found' }));
app.use(errorHandler);

return app;
}

if (require.main === module) {
  mongoose.connect(cfg.mongoUri).then(() => {
    const store = MongoStore.create({
      mongoUrl: cfg.mongoUri,
      collectionName: 'sessions',
      ttl: cfg.sessionMaxAgeMs / 1000
    });

    createApp({ sessionStore: store }).listen(cfg.port, () =>
      console.log(`MargDrishti API on :${cfg.port}`)
    );
  }).catch(e => {
    console.error('MongoDB connection failed:', e.message);
    process.exit(1);
  });
}
