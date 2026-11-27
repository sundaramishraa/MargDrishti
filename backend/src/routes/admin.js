const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Ward = require('../models/Ward');
const AuditLog = require('../models/AuditLog');
const { requireAuth } = require('../middleware/auth');
const { wrap, parse } = require('../middleware/common');
const { audit } = require('../utils/audit');
const { push } = require('../utils/timeline');
const { staffView, findByTicket } = require('./shared');

router.use(requireAuth('Admin'));
const OPEN = { $nin: ['Resolved', 'Rejected'] };

router.get('/dashboard', wrap(async (_req, res) => {
  const now = new Date(), startDay = new Date(now); startDay.setHours(0, 0, 0, 0);
  const year = new Date(now.getFullYear(), now.getMonth() - 11, 1);
  const grp = (f) => Complaint.aggregate([{ $group: { _id: f, n: { $sum: 1 } } }, { $sort: { n: -1 } }]);
  const [total, today, byStatus, bySeverity, byZone, byWard, byAuthority, monthly, overdue, critical, res_] = await Promise.all([
    Complaint.countDocuments(), Complaint.countDocuments({ createdAt: { $gte: startDay } }),
    grp('$status'), grp('$severity'), grp('$zone'),
    Complaint.aggregate([{ $group: { _id: { n: '$wardNumber', w: '$ward' }, n: { $sum: 1 } } }, { $sort: { n: -1 } }, { $limit: 15 }]),
    grp('$roadAuthority'),
    Complaint.aggregate([{ $match: { createdAt: { $gte: year } } }, { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } }, n: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
    Complaint.countDocuments({ status: OPEN, dueAt: { $lt: now } }),
    Complaint.countDocuments({ status: OPEN, severity: 'critical' }),
    Complaint.aggregate([{ $match: { resolvedAt: { $exists: true } } }, { $group: { _id: null, avgMs: { $avg: { $subtract: ['$resolvedAt', '$createdAt'] } }, n: { $sum: 1 } } }])]);
  const c = Object.fromEntries(byStatus.map(s => [s._id, s.n]));
  res.json({
    total, today, overdue, criticalOpen: critical,
    pendingVerification: c['Pending Verification'] || 0,
    assignedInspections: (c['Assigned to Inspector'] || 0) + (c['Inspection in Progress'] || 0),
    repairPending: (c['Verified'] || 0) + (c['Assigned to Ward Officer'] || 0) + (c['Repair Scheduled'] || 0),
    repairInProgress: c['Repair in Progress'] || 0, resolved: c['Resolved'] || 0,
    avgResolutionDays: res_[0] ? +(res_[0].avgMs / 86400000).toFixed(1) : null,
    resolutionRate: total ? +(((c['Resolved'] || 0) / total) * 100).toFixed(1) : 0,
    byStatus: byStatus.map(x => ({ name: x._id, value: x.n })), bySeverity: bySeverity.map(x => ({ name: x._id, value: x.n })),
    byZone: byZone.map(x => ({ name: x._id, value: x.n })), byWard: byWard.map(x => ({ name: `${x._id.n} ${x._id.w}`, value: x.n })),
    byAuthority: byAuthority.map(x => ({ name: x._id, value: x.n })), monthly: monthly.map(x => ({ name: x._id, value: x.n }))
  });
}));

const listQ = z.object({ status: z.string().optional(), severity: z.string().optional(), zone: z.string().optional(), ward: z.coerce.number().optional(), authority: z.string().optional(),
  inspector: z.string().regex(/^[a-f0-9]{24}$/).optional(), wardOfficer: z.string().regex(/^[a-f0-9]{24}$/).optional(), q: z.string().max(60).optional(), from: z.string().optional(), to: z.string().optional(),
  overdue: z.string().optional(), page: z.coerce.number().min(1).default(1), limit: z.coerce.number().min(1).max(500).default(25) });

function buildFilter(q) {
  const f = {};
  if (q.status) f.status = q.status; if (q.severity) f.severity = q.severity; if (q.zone) f.zone = q.zone;
  if (q.ward) f.wardNumber = q.ward; if (q.authority) f.roadAuthority = q.authority;
  if (q.inspector) f.assignedInspector = q.inspector; if (q.wardOfficer) f.assignedWardOfficer = q.wardOfficer;
  if (q.q) f.ticketId = { $regex: '^' + q.q.toUpperCase().replace(/[^A-Z0-9-]/g, ''), $options: 'i' };
  if (q.from || q.to) f.createdAt = { ...(q.from && { $gte: new Date(q.from) }), ...(q.to && { $lte: new Date(q.to) }) };
  if (q.overdue === 'true') { f.status = OPEN; f.dueAt = { $lt: new Date() }; }
  return f;
}
router.get('/complaints', wrap(async (req, res) => {
  const q = parse(listQ, req.query), f = buildFilter(q);
  const [items, total] = await Promise.all([
    Complaint.find(f, '-media.detections -media.frameSummary').sort('-createdAt').skip((q.page - 1) * q.limit).limit(q.limit).populate('assignedInspector assignedWardOfficer', 'name email').lean(),
    Complaint.countDocuments(f)]);
  res.json({ items, total, page: q.page, pages: Math.ceil(total / q.limit) });
}));
router.get('/complaints/:ticketId', wrap(async (req, res) => {
  const c = await (await findByTicket(req.params.ticketId)).populate('assignedInspector assignedWardOfficer', 'name email');
  res.json(staffView(c, 'Admin'));
}));

router.post('/assign', wrap(async (req, res) => {
  const b = parse(z.object({ ticketId: z.string(), inspectorId: z.string().regex(/^[a-f0-9]{24}$/).optional(), wardOfficerId: z.string().regex(/^[a-f0-9]{24}$/).optional(), repairTeam: z.string().max(80).optional() }), req.body);
  const c = await findByTicket(b.ticketId);
  if (b.inspectorId) {
    const u = await User.findOne({ _id: b.inspectorId, role: 'Inspector', active: true }); if (!u) return res.status(400).json({ error: 'Inspector not found' });
    const re = !!c.assignedInspector;
    c.assignedInspector = u._id;
    if (['Submitted', 'AI Analysis Completed', 'Pending Verification', 'Assigned to Inspector'].includes(c.status)) push(c, 'Assigned to Inspector', re ? 'Inspection reassigned' : 'Assigned for physical inspection', req.user.name);
    else push(c, null, `Inspector ${re ? 're' : ''}assigned: ${u.name}`, req.user.name, false);
  }
  if (b.wardOfficerId) {
    const u = await User.findOne({ _id: b.wardOfficerId, role: 'WardOfficer', active: true }); if (!u) return res.status(400).json({ error: 'Ward officer not found' });
    c.assignedWardOfficer = u._id;
    if (['Verified', 'Assigned to Ward Officer'].includes(c.status)) push(c, 'Assigned to Ward Officer', 'Forwarded for repair', req.user.name);
    else push(c, null, `Ward officer assigned: ${u.name}`, req.user.name, false);
  }
  if (b.repairTeam) c.assignedRepairTeam = b.repairTeam;
  await c.save(); audit(req.user, 'assign', c.ticketId, b);
  res.json({ ok: true });
}));

router.patch('/complaints/:ticketId', wrap(async (req, res) => {
  const b = parse(z.object({ priority: z.enum(['low', 'normal', 'high', 'urgent']).optional(), severity: z.enum(['minor', 'moderate', 'severe', 'critical', 'unassessed']).optional(),
    roadAuthority: z.enum(['MCD', 'PWD Delhi', 'NDMC', 'DDA', 'NHAI', 'Other']).optional(), wardNumber: z.number().int().min(1).max(250).optional(),
    status: z.enum(Complaint.STATUSES).optional(), publicNote: z.string().max(500).optional(), internalNote: z.string().max(500).optional() }), req.body);
  const c = await findByTicket(req.params.ticketId);
  if (b.priority) c.priority = b.priority;
  if (b.severity) { c.severity = b.severity; c.severityIsAiEstimate = false; }
  if (b.roadAuthority) c.roadAuthority = b.roadAuthority;
  if (b.wardNumber) { const w = await Ward.findOne({ wardNumber: b.wardNumber }); if (!w) return res.status(400).json({ error: 'Unknown ward' }); Object.assign(c, { wardNumber: w.wardNumber, ward: w.wardName, zone: w.zone }); }
  if (b.status && b.status !== c.status) {
    if (b.status === 'Rejected' && !b.publicNote) return res.status(400).json({ error: 'A public reason is required to reject a complaint' });
    push(c, b.status, b.publicNote || 'Status updated by administrator', req.user.name);
    if (b.status === 'Resolved') c.resolvedAt = new Date(); else if (c.resolvedAt) c.resolvedAt = undefined;
  } else if (b.publicNote) push(c, null, b.publicNote, req.user.name);
  if (b.internalNote) push(c, null, b.internalNote, req.user.name, false);
  await c.save(); audit(req.user, 'update-complaint', c.ticketId, b);
  res.json({ ok: true });
}));

// ---- Users ----
router.get('/users', wrap(async (req, res) => res.json(await User.find(req.query.role ? { role: String(req.query.role) } : {}).sort('role name').lean())));
router.post('/users', wrap(async (req, res) => {
  const b = parse(z.object({ name: z.string().min(2).max(80), email: z.string().email(), password: z.string().min(8).max(100), role: z.enum(['Admin', 'Inspector', 'WardOfficer']), assignedZones: z.array(z.string()).optional(), assignedWards: z.array(z.number().int().min(1).max(250)).optional() }), req.body);
  if (await User.exists({ email: b.email.toLowerCase() })) return res.status(409).json({ error: 'Email already in use' });
  const u = await User.create({ ...b, email: b.email.toLowerCase(), passwordHash: await bcrypt.hash(b.password, 12) });
  audit(req.user, 'create-user', u.email, { role: u.role });
  res.status(201).json({ id: u._id });
}));
router.patch('/users/:id', wrap(async (req, res) => {
  const b = parse(z.object({ name: z.string().min(2).optional(), active: z.boolean().optional(), role: z.enum(['Admin', 'Inspector', 'WardOfficer']).optional(), password: z.string().min(8).max(100).optional(), assignedZones: z.array(z.string()).optional(), assignedWards: z.array(z.number().int().min(1).max(250)).optional() }), req.body);
  if (!/^[a-f0-9]{24}$/.test(req.params.id)) return res.status(400).json({ error: 'Bad id' });
  if (req.params.id === String(req.user._id) && (b.active === false || (b.role && b.role !== 'Admin'))) return res.status(400).json({ error: 'You cannot deactivate or demote yourself' });
  const { password, ...rest } = b; const upd = { ...rest }; if (password) upd.passwordHash = await bcrypt.hash(password, 12);
  const u = await User.findByIdAndUpdate(req.params.id, { $set: upd }, { new: true }); if (!u) return res.status(404).json({ error: 'Not found' });
  audit(req.user, 'update-user', u.email, { ...rest, passwordReset: !!password }); res.json({ ok: true });
}));

// ---- Reference data, reports, audit ----
router.get('/zones', wrap(async (_req, res) => res.json(await Ward.aggregate([{ $group: { _id: '$zone', wards: { $sum: 1 } } }, { $sort: { _id: 1 } }]))));
router.get('/wards', wrap(async (_req, res) => res.json(await Ward.find().sort('wardNumber').populate('assignedWardOfficer', 'name').lean())));
router.patch('/wards/:no', wrap(async (req, res) => {
  const b = parse(z.object({ roadAuthorityDefault: z.enum(['MCD', 'PWD Delhi', 'NDMC', 'DDA', 'NHAI', 'Other']).optional(), zone: z.string().optional(), assignedWardOfficer: z.string().regex(/^[a-f0-9]{24}$/).nullable().optional() }), req.body);
  const w = await Ward.findOneAndUpdate({ wardNumber: +req.params.no }, { $set: b }, { new: true }); if (!w) return res.status(404).json({ error: 'Not found' });
  if (b.assignedWardOfficer) await User.updateOne({ _id: b.assignedWardOfficer, role: 'WardOfficer' }, { $addToSet: { assignedWards: w.wardNumber } });
  audit(req.user, 'update-ward', String(w.wardNumber), b); res.json({ ok: true });
}));
router.get('/reports', wrap(async (req, res) => {
  const items = await Complaint.find(buildFilter(parse(listQ, req.query))).sort('-createdAt').limit(20000).lean();
  const esc = (v) => { v = v == null ? '' : String(v); if (/^[=+\-@]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; }; // CSV-injection safe
  const head = ['ticketId', 'createdAt', 'status', 'severity', 'potholes', 'priority', 'zone', 'wardNumber', 'ward', 'authority', 'lat', 'lng', 'resolvedAt'];
  const rows = items.map(c => [c.ticketId, c.createdAt.toISOString(), c.status, c.severity, c.totalPotholes, c.priority, c.zone, c.wardNumber, c.ward, c.roadAuthority, c.location.coordinates[1], c.location.coordinates[0], c.resolvedAt?.toISOString()].map(esc).join(','));
  res.set({ 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="margdrishti-complaints.csv"' }).send([head.join(','), ...rows].join('\n'));
}));
router.get('/audit-logs', wrap(async (_req, res) => res.json(await AuditLog.find().sort('-createdAt').limit(300).lean())));
module.exports = router;
