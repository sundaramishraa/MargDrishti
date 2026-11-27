// Configurable, rule-based severity ESTIMATE from 2-D boxes. It cannot measure depth.
const cfg = require('../config').severity;
const LEVELS = ['minor', 'moderate', 'severe', 'critical'];

function detectionSeverity(d, w, h) {
  const [x1, y1, x2, y2] = d.bbox;
  const pct = (Math.max(0, x2 - x1) * Math.max(0, y2 - y1)) / (w * h) * 100;
  let i = pct >= cfg.areaPct.critical ? 3 : pct >= cfg.areaPct.severe ? 2 : pct >= cfg.areaPct.moderate ? 1 : 0;
  if (d.confidence < 0.35) i = Math.min(i, 1); // weak detections never auto-escalate
  return { level: LEVELS[i], areaPct: +pct.toFixed(2) };
}

// dets: [{bbox, confidence}], dims: {width,height}
function overall(dets, dims) {
  if (!dets.length) return 'unassessed';
  let top = 0;
  for (const d of dets) top = Math.max(top, LEVELS.indexOf(detectionSeverity(d, dims.width, dims.height).level));
  if (dets.length >= cfg.countEscalation) top = Math.min(3, top + 1);
  return LEVELS[top];
}
const rank = (s) => LEVELS.indexOf(s);
module.exports = { detectionSeverity, overall, LEVELS, rank };
