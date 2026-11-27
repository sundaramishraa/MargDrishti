// const router = require('express').Router();
// const { z } = require('zod');
// const Complaint = require('../models/Complaint');
// const Ward = require('../models/Ward');
// const { wrap, limiter, parse } = require('../middleware/common');
// const geo = require('../utils/geo');
// const { geojson, hasBoundaries, wardNumberAt } = require('../utils/ward');

// router.get('/stats', wrap(async (_req, res) => {
//   const [total, potholes, inspected, resolved] = await Promise.all([
//     Complaint.countDocuments(), Complaint.aggregate([{ $group: { _id: null, n: { $sum: '$totalPotholes' } } }]),
//     Complaint.countDocuments({ 'inspection.date': { $exists: true } }), Complaint.countDocuments({ status: 'Resolved' })]);
//   res.json({ totalComplaints: total, potholesDetected: potholes[0]?.n || 0, inspectionsCompleted: inspected, repairsCompleted: resolved });
// }));

// // Anonymous map markers: no names, emails or descriptions.
// router.get('/map', wrap(async (_req, res) => {
//   const rows = await Complaint.find({}, 'ticketId location severity status wardNumber totalPotholes').limit(3000).lean();
//   res.json(rows.map(r => ({ ticketId: r.ticketId, lat: r.location.coordinates[1], lng: r.location.coordinates[0], severity: r.severity, status: r.status, wardNumber: r.wardNumber, potholes: r.totalPotholes })));
// }));

// router.get('/wards', wrap(async (_req, res) => res.json(await Ward.find({}, 'wardNumber wardName zone municipalCorporation -_id').sort('wardNumber').lean())));
// router.get('/ward-boundaries', (_req, res) => res.json({ available: hasBoundaries(), geojson: geojson() }));
// router.get('/ward-at', (req, res) => {
//   const { lat, lng } = parse(z.object({ lat: z.coerce.number(), lng: z.coerce.number() }), req.query);
//   res.json({ wardNumber: wardNumberAt(lat, lng), boundariesAvailable: hasBoundaries() });
// });

// router.get('/geo/reverse', limiter(1, 30), wrap(async (req, res) => {
//   const { lat, lng } = parse(z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) }), req.query);
//   try { res.json(await geo.reverse(lat, lng)); } catch { res.status(502).json({ error: 'Address lookup unavailable. Enter the address manually.' }); }
// }));
// router.get('/geo/search', limiter(1, 20), wrap(async (req, res) => {
//   const { q } = parse(z.object({ q: z.string().min(3).max(120) }), req.query);
//   try { res.json(await geo.search(q)); } catch { res.status(502).json({ error: 'Search unavailable' }); }
// }));
// module.exports = router;



const router = require('express').Router();
const { z } = require('zod');
const Complaint = require('../models/Complaint');
const Ward = require('../models/Ward');
const { wrap, limiter, parse } = require('../middleware/common');
const geo = require('../utils/geo');
const { geojson, hasBoundaries, wardNumberAt } = require('../utils/ward');

router.get('/stats', wrap(async (_req, res) => {
  const [total, potholes, inspected, resolved] = await Promise.all([
    Complaint.countDocuments(), Complaint.aggregate([{ $group: { _id: null, n: { $sum: '$totalPotholes' } } }]),
    Complaint.countDocuments({ 'inspection.date': { $exists: true } }), Complaint.countDocuments({ status: 'Resolved' })]);
  res.json({ totalComplaints: total, potholesDetected: potholes[0]?.n || 0, inspectionsCompleted: inspected, repairsCompleted: resolved });
}));

// Anonymous map markers: no names, emails or descriptions.
router.get('/map', wrap(async (_req, res) => {
  const rows = await Complaint.find({}, 'ticketId location severity status wardNumber totalPotholes').limit(3000).lean();
  res.json(rows.map(r => ({
    ticketId: r.ticketId,
    lat: r.location?.coordinates?.[1] ?? 0,
    lng: r.location?.coordinates?.[0] ?? 0,
    severity: r.severity,
    status: r.status,
    wardNumber: r.wardNumber,
    potholes: r.totalPotholes
  })));
}));

router.get('/wards', wrap(async (_req, res) => res.json(await Ward.find({}, 'wardNumber wardName zone municipalCorporation -_id').sort('wardNumber').lean())));
router.get('/ward-boundaries', (_req, res) => res.json({ available: hasBoundaries(), geojson: geojson() }));
router.get('/ward-at', (req, res) => {
  const { lat, lng } = parse(z.object({ lat: z.coerce.number(), lng: z.coerce.number() }), req.query);
  res.json({ wardNumber: wardNumberAt(lat, lng), boundariesAvailable: hasBoundaries() });
});

router.get('/geo/reverse', limiter(1, 30), wrap(async (req, res) => {
  const { lat, lng } = parse(z.object({ lat: z.coerce.number().min(-90).max(90), lng: z.coerce.number().min(-180).max(180) }), req.query);
  try { res.json(await geo.reverse(lat, lng)); } catch { res.status(502).json({ error: 'Address lookup unavailable. Enter the address manually.' }); }
}));
router.get('/geo/search', limiter(1, 20), wrap(async (req, res) => {
  const { q } = parse(z.object({ q: z.string().min(3).max(120) }), req.query);
  try { res.json(await geo.search(q)); } catch { res.status(502).json({ error: 'Search unavailable' }); }
}));

module.exports = router;