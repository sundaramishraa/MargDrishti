require('dotenv').config();
const path = require('path');
const isProd = process.env.NODE_ENV === 'production';
for (const k of ['JWT_SECRET', 'SESSION_SECRET']) {
  if (isProd && (!process.env[k] || process.env[k].startsWith('change-me'))) throw new Error(`${k} must be set to a long random value in production`);
}
module.exports = {
  isProd,
  port: +process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/margdrishti',
  jwtSecret: process.env.JWT_SECRET || 'dev-only-secret',
  sessionSecret: process.env.SESSION_SECRET || 'dev-only-session-secret',
  cookieSameSite: process.env.COOKIE_SAMESITE || 'lax',
  sessionMaxAgeMs: 8 * 3600 * 1000,
  captcha: { ttlMs: 5 * 60 * 1000 },
  appUrl: process.env.APP_URL || 'http://localhost:3000',
  apiPublicUrl: process.env.API_PUBLIC_URL || 'http://localhost:5000',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:3000,http://localhost:3001').split(',').map(s => s.trim()),
  aiUrl: process.env.AI_SERVICE_URL || 'http://localhost:8000',
  brevoApiKey: process.env.BREVO_API_KEY || '',
  smtp: { host: process.env.SMTP_HOST, port: +process.env.SMTP_PORT || 587, user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD, from: process.env.SMTP_FROM || process.env.MAIL_FROM || 'MargDrishti <no-reply@localhost>' },
  storage: process.env.STORAGE_DRIVER || 'local',
  cloudinary: { name: process.env.CLOUDINARY_CLOUD_NAME, key: process.env.CLOUDINARY_API_KEY, secret: process.env.CLOUDINARY_API_SECRET },
  uploadsDir: path.join(__dirname, '..', 'uploads'),
  maxImageBytes: (+process.env.MAX_IMAGE_MB || 15) * 1048576,
  maxVideoBytes: (+process.env.MAX_VIDEO_MB || 80) * 1048576,
  wardGeoJson: path.resolve(__dirname, '..', process.env.WARD_GEOJSON_PATH || '../data/delhi-wards.geojson'),
  wardNoProp: process.env.WARD_GEOJSON_NO_PROP || 'Ward_No',
  delhiBBox: { minLat: 28.40, maxLat: 28.90, minLng: 76.83, maxLng: 77.35 },
  // Severity rules: area = % of the image covered by one pothole box. Tune freely.
  severity: { areaPct: { moderate: 1.0, severe: 4.0, critical: 10.0 }, countEscalation: 5 },
  otp: { ttlMs: 5 * 60 * 1000, maxAttempts: 5, resendCooldownMs: 60 * 1000 },
  slaDays: { critical: 3, severe: 7, moderate: 15, minor: 30, unassessed: 15 }
};
