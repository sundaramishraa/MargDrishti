const router = require('express').Router();
const { z } = require('zod');
const Complaint = require('../models/Complaint');
const { requireAuth } = require('../middleware/auth');
const { upload, wrap, parse } = require('../middleware/common');
const storage = require('../utils/storage');
const { sniff } = require('../utils/files');
const { push } = require('../utils/timeline');
const { audit } = require('../utils/audit');
const { staffView, findByTicket } = require('./shared');

router.use(requireAuth('WardOfficer'));
const scope = (u) => ({ $or: [{ assignedWardOfficer: u._id }, { wardNumber: { $in: u.assignedWards || [] } }], status: { $in: ['Verified', 'Assigned to Ward Officer', 'Repair Scheduled', 'Repair in Progress', 'Resolved', 'Reopened'] } });
const mine = async (req, id) => {
  const c = await findByTicket(id);
  if (String(c.assignedWardOfficer) !== String(req.user._id) && !(req.user.assignedWards || []).includes(c.wardNumber)) { const e = new Error('Complaint is outside your assigned wards'); e.status = 403; throw e; }
  return c;
};
const savePhotos = async (files = []) => { const out = []; for (const f of files) { const t = sniff(f.buffer); if (t?.kind !== 'image') { const e = new Error('Only JPG/PNG/WEBP photographs are allowed'); e.status = 400; throw e; } out.push(await storage.save(f.buffer, { folder: 'repairs', ext: t.ext, mime: t.mime })); } return out; };

router.get('/complaints', wrap(async (req, res) => {
  const items = await Complaint.find(scope(req.user)).sort('dueAt').limit(500);
  res.json(items.map(c => staffView(c, 'WardOfficer')));
}));

const isoDate = z.string().refine(s => !Number.isNaN(Date.parse(s)), 'invalid date');
router.post('/assign-repair', wrap(async (req, res) => {
  const b = parse(z.object({ ticketId: z.string(), team: z.string().trim().min(2).max(80), scheduledDate: isoDate, expectedCompletion: isoDate }), req.body);
  const c = await mine(req, b.ticketId);
  if (!['Verified', 'Assigned to Ward Officer', 'Reopened', 'Repair Scheduled'].includes(c.status)) return res.status(409).json({ error: `Cannot schedule repair while status is "${c.status}"` });
  c.assignedWardOfficer = c.assignedWardOfficer || req.user._id; c.assignedRepairTeam = b.team;
  c.repair = { ...(c.repair?.toObject?.() || {}), team: b.team, scheduledDate: new Date(b.scheduledDate), expectedCompletion: new Date(b.expectedCompletion) };
  push(c, 'Repair Scheduled', `Repair scheduled for ${new Date(b.scheduledDate).toLocaleDateString('en-IN')}`, req.user.name);
  await c.save(); audit(req.user, 'repair-scheduled', c.ticketId, b); res.json({ ok: true });
}));

router.patch('/repairs/:ticketId', upload.fields([{ name: 'before', maxCount: 4 }, { name: 'after', maxCount: 4 }]), wrap(async (req, res) => {
  const b = parse(z.object({ action: z.enum(['start', 'resolve', 'reopen', 'note']), notes: z.string().max(1000).optional(), publicNote: z.string().max(300).optional() }), req.body);
  const c = await mine(req, req.params.ticketId);
  const before = await savePhotos(req.files?.before), after = await savePhotos(req.files?.after);
  c.repair = c.repair || {};
  if (before.length) c.repair.beforePhotos = [...(c.repair.beforePhotos || []), ...before];
  if (after.length) c.repair.afterPhotos = [...(c.repair.afterPhotos || []), ...after];
  if (b.notes) c.repair.notes = b.notes; if (b.publicNote) c.repair.publicNote = b.publicNote;
  if (b.action === 'start') {
    if (c.status !== 'Repair Scheduled') return res.status(409).json({ error: 'Schedule the repair first' });
    push(c, 'Repair in Progress', b.publicNote || 'Repair work has started', req.user.name);
  } else if (b.action === 'resolve') {
    if (!['Repair in Progress', 'Repair Scheduled'].includes(c.status)) return res.status(409).json({ error: `Cannot resolve while status is "${c.status}"` });
    if (!(c.repair.afterPhotos || []).length) return res.status(400).json({ error: 'Upload at least one after-repair photograph to mark as resolved' });
    c.resolvedAt = new Date(); c.repair.completedAt = c.resolvedAt; push(c, 'Resolved', b.publicNote || 'Repair completed', req.user.name);
  } else if (b.action === 'reopen') {
    if (c.status !== 'Resolved') return res.status(409).json({ error: 'Only resolved complaints can be reopened' });
    if (!b.publicNote) return res.status(400).json({ error: 'Give a reason for reopening' });
    c.resolvedAt = undefined; c.repair.completedAt = undefined; push(c, 'Reopened', b.publicNote, req.user.name);
  } else if (b.publicNote) push(c, null, b.publicNote, req.user.name);
  await c.save(); audit(req.user, `repair-${b.action}`, c.ticketId); res.json({ ok: true, status: c.status });
}));
module.exports = router;
