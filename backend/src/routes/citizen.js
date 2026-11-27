const router = require('express').Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const cfg = require('../config');
const Otp = require('../models/Otp');
const Analysis = require('../models/Analysis');
const Complaint = require('../models/Complaint');
const Ward = require('../models/Ward');
const { upload, limiter, wrap, parse } = require('../middleware/common');
const storage = require('../utils/storage');
const { sniff } = require('../utils/files');
const ai = require('../utils/ai');
const sev = require('../utils/severity');
const { newTicketId, TICKET_RE } = require('../utils/ticket');
const { push, dueDate } = require('../utils/timeline');
const { wardNumberAt } = require('../utils/ward');
const { sendOtp, sendConfirmation } = require('../utils/email');
const { buildPdf } = require('../utils/pdf');
const { publicView } = require('./shared');

const hmac = (otp, email) => crypto.createHmac('sha256', cfg.jwtSecret).update(`${email}:${otp}`).digest('hex');
const emailSchema = z.object({ email: z.string().email().max(120).transform(s => s.toLowerCase()) });

// ---- OTP ----
router.post('/send-otp', limiter(60, 10), wrap(async (req, res) => {
  const { email } = parse(emailSchema, req.body);
  const last = await Otp.findOne({ email }).sort({ createdAt: -1 });
  if (last && Date.now() - last.createdAt.getTime() < cfg.otp.resendCooldownMs) {
    const wait = Math.ceil((cfg.otp.resendCooldownMs - (Date.now() - last.createdAt.getTime())) / 1000);
    return res.status(429).json({ error: `Please wait ${wait}s before requesting another code`, retryAfter: wait });
  }
  const otp = String(crypto.randomInt(0, 1000000)).padStart(6, '0');
  await Otp.deleteMany({ email });
  await Otp.create({ email, otpHash: hmac(otp, email), expiresAt: new Date(Date.now() + cfg.otp.ttlMs) });
  try { await sendOtp(email, otp); }
  catch (e) { await Otp.deleteMany({ email }); console.error('OTP email failed:', e.message); return res.status(502).json({ error: 'Could not send the verification email. Please try again later.' }); }
  res.json({ ok: true, expiresInSeconds: cfg.otp.ttlMs / 1000, cooldownSeconds: cfg.otp.resendCooldownMs / 1000 });
}));

router.post('/verify-otp', limiter(15, 20), wrap(async (req, res) => {
  const { email, otp } = parse(emailSchema.extend({ otp: z.string().regex(/^\d{6}$/) }), req.body);
  const rec = await Otp.findOne({ email }).sort({ createdAt: -1 });
  if (!rec || rec.expiresAt < new Date()) return res.status(400).json({ error: 'Code expired. Request a new one.' });
  if (rec.attempts >= cfg.otp.maxAttempts) { await rec.deleteOne(); return res.status(429).json({ error: 'Too many wrong attempts. Request a new code.' }); }
  rec.attempts += 1;
  const a = Buffer.from(hmac(otp, email)), b = Buffer.from(rec.otpHash);
  if (!crypto.timingSafeEqual(a, b)) { await rec.save(); return res.status(400).json({ error: `Incorrect code. ${cfg.otp.maxAttempts - rec.attempts} attempts left.` }); }
  await rec.deleteOne();
  const otpToken = jwt.sign({ email, purpose: 'email-verified' }, cfg.jwtSecret, { expiresIn: '30m' });
  res.json({ ok: true, otpToken });
}));

// ---- AI analysis ----
router.post('/analyze', limiter(60, 30), upload.array('files', 10), wrap(async (req, res) => {
  const files = req.files || [];
  if (!files.length) return res.status(400).json({ error: 'Upload at least one image or video' });
  const out = []; let aiAvailable = true; let gps = null; let totalPotholes = 0; let maxConf = 0; let worst = 'unassessed';
  for (const f of files) {
    const t = sniff(f.buffer);
    if (!t) return res.status(400).json({ error: `${f.originalname}: unsupported or corrupted file (use JPG, PNG, WEBP, MP4 or MOV)` });
    if (t.kind === 'image' && f.size > cfg.maxImageBytes) return res.status(413).json({ error: `${f.originalname}: image exceeds ${cfg.maxImageBytes / 1048576} MB` });
    const url = await storage.save(f.buffer, { folder: 'complaints', ext: t.ext, mime: t.mime });
    const entry = { kind: t.kind, url, name: f.originalname, totalPotholes: 0, detections: [], frameSummary: [] };
    try {
      if (t.kind === 'image') {
        const r = await ai.detectImage(f.buffer, `f.${t.ext}`, t.mime);
        Object.assign(entry, { width: r.width, height: r.height, totalPotholes: r.total_potholes, detections: r.detections });
        if (r.annotated_image_b64) entry.annotatedUrl = await storage.save(Buffer.from(r.annotated_image_b64, 'base64'), { folder: 'annotated', ext: 'jpg', mime: 'image/jpeg' });
        if (r.gps && !gps) gps = { ...r.gps, source: 'image EXIF' };
      } else {
        const r = await ai.detectVideo(f.buffer, `f.${t.ext}`, t.mime);
        Object.assign(entry, { width: r.width, height: r.height, totalPotholes: r.total_unique_potholes, detections: r.detections, frameSummary: r.frame_summary });
        if (r.annotated_video_path) entry.annotatedUrl = await storage.save(await ai.fetchOutput(r.annotated_video_path), { folder: 'annotated', ext: 'mp4', mime: 'video/mp4' });
        if (r.gps && !gps) gps = { ...r.gps, source: 'video metadata' };
      }
      const s = sev.overall(entry.detections, { width: entry.width, height: entry.height });
      entry.severity = s; if (sev.rank(s) > sev.rank(worst)) worst = s;
      totalPotholes += entry.totalPotholes;
      for (const d of entry.detections) maxConf = Math.max(maxConf, d.confidence);
    } catch (e) {
      aiAvailable = false; entry.aiError = e.message; console.error('AI failure:', e.message);
    }
    out.push(entry);
  }
  const rec = await Analysis.create({ files: out, totalPotholes, severity: worst, maxConfidence: maxConf, aiAvailable, gps });
  res.json({ analysisId: rec._id, aiAvailable, totalPotholes, severity: worst, maxConfidence: maxConf, gps, files: out,
    notice: aiAvailable ? undefined : 'AI analysis is unavailable right now. You can still submit; an inspector will verify the pothole manually.' });
}));

// ---- Create complaint ----
const createSchema = z.object({
  analysisId: z.string().regex(/^[a-f0-9]{24}$/), otpToken: z.string().min(20),
  name: z.string().trim().min(2).max(80), phone: z.string().regex(/^[0-9+\-\s]{7,15}$/).optional().or(z.literal('')),
  description: z.string().trim().max(1000).optional(),
  lat: z.number(), lng: z.number(), accuracy: z.number().nonnegative().optional(),
  address: z.object({ line: z.string().max(200).optional(), locality: z.string().max(100).optional(), city: z.string().max(80).optional(), district: z.string().max(80).optional(), state: z.string().max(80).optional(), postcode: z.string().max(10).optional(), country: z.string().max(60).optional() }),
  wardNumber: z.number().int().min(1).max(250).optional(), roadAuthority: z.enum(['MCD', 'PWD Delhi', 'NDMC', 'DDA', 'NHAI', 'Other']).default('MCD')
});

router.post('/', limiter(60, 15), wrap(async (req, res) => {
  const b = parse(createSchema, req.body);
  let tok; try { tok = jwt.verify(b.otpToken, cfg.jwtSecret); } catch { return res.status(401).json({ error: 'Email verification expired. Please verify again.' }); }
  if (tok.purpose !== 'email-verified') return res.status(401).json({ error: 'Invalid verification' });
  const bb = cfg.delhiBBox;
  if (b.lat < bb.minLat || b.lat > bb.maxLat || b.lng < bb.minLng || b.lng > bb.maxLng) return res.status(400).json({ error: 'Location is outside Delhi' });
  const an = await Analysis.findOneAndUpdate({ _id: b.analysisId, consumed: false }, { consumed: true });
  if (!an) return res.status(400).json({ error: 'Media analysis expired or already used. Please upload again.' });

  // Prefer real polygon lookup when boundaries exist; otherwise trust the citizen's ward choice.
  const polyNo = wardNumberAt(b.lat, b.lng);
  const wardNumber = polyNo || b.wardNumber;
  const wardRecord = wardNumber ? await Ward.findOne({ wardNumber }) : null;
  const ward = wardRecord || {
    wardNumber, wardName: wardNumber ? `Ward ${wardNumber}` : 'Unassigned', zone: 'Unassigned',
    municipalCorporation: 'MCD', roadAuthorityDefault: 'MCD'
  };

  const c = new Complaint({
    ticketId: '', citizenName: b.name, citizenEmail: tok.email, citizenPhone: b.phone || undefined, description: b.description,
    media: an.files.map(({ kind, url, annotatedUrl, totalPotholes, detections, frameSummary, width, height }) => ({ kind, url, annotatedUrl, totalPotholes, detections, frameSummary, width, height })),
    totalPotholes: an.totalPotholes, severity: an.aiAvailable ? an.severity : 'unassessed', severityIsAiEstimate: true,
    confidence: an.maxConfidence || undefined, aiAvailable: an.aiAvailable,
    location: { type: 'Point', coordinates: [b.lng, b.lat] }, locationAccuracyM: b.accuracy, address: b.address,
    ward: ward.wardName, wardNumber: ward.wardNumber, zone: ward.zone, municipalCorporation: ward.municipalCorporation,
    roadAuthority: b.roadAuthority || ward.roadAuthorityDefault
  });
  c.dueAt = dueDate(c.severity);
  push(c, 'Submitted', 'Complaint registered by citizen', 'citizen');
  if (an.aiAvailable) push(c, 'AI Analysis Completed', `${c.totalPotholes} pothole(s) detected (AI estimate, unverified)`, 'system');
  push(c, 'Pending Verification', 'Awaiting assignment for physical inspection', 'system');
  for (let i = 0; i < 5; i++) {
    c.ticketId = newTicketId();
    try { await c.save(); break; } catch (e) { if (e.code !== 11000 || i === 4) throw e; }
  }
  buildPdf(c).then(pdf => sendConfirmation(c, pdf)).catch(e => console.error('confirmation email failed:', e.message));
  res.status(201).json({ ticketId: c.ticketId, createdAt: c.createdAt, status: c.status, totalPotholes: c.totalPotholes, severity: c.severity, ward: c.ward, wardNumber: c.wardNumber, zone: c.zone, roadAuthority: c.roadAuthority, address: c.address, description: c.description });
}));

// ---- Tracking & PDF (ticket ID is the unguessable capability) ----
router.get('/track/:ticketId', limiter(15, 60), wrap(async (req, res) => {
  const id = req.params.ticketId.toUpperCase();
  if (!TICKET_RE.test(id)) return res.status(400).json({ error: 'Invalid ticket ID format (e.g. MD-2026-7A4D91)' });
  const c = await Complaint.findOne({ ticketId: id });
  if (!c) return res.status(404).json({ error: 'No complaint found for this ticket ID' });
  res.json(publicView(c));
}));

router.get('/:ticketId/report', limiter(15, 30), wrap(async (req, res) => {
  const id = req.params.ticketId.toUpperCase();
  if (!TICKET_RE.test(id)) return res.status(400).json({ error: 'Invalid ticket ID' });
  const c = await Complaint.findOne({ ticketId: id });
  if (!c) return res.status(404).json({ error: 'Not found' });
  const pdf = await buildPdf(c);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${id}.pdf"` }).send(pdf);
}));

module.exports = router;
