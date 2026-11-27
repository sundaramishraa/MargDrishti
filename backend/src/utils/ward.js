// Point-in-polygon ward lookup. Works only if a real ward GeoJSON exists (see README).
const fs = require('fs');
const cfg = require('../config');
let features = null;
function load() {
  if (features !== null) return features;
  try { features = JSON.parse(fs.readFileSync(cfg.wardGeoJson, 'utf8')).features || []; }
  catch { features = []; }
  return features;
}
const inRing = (x, y, ring) => {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const inPoly = (x, y, poly) => inRing(x, y, poly[0]) && !poly.slice(1).some(h => inRing(x, y, h));
exports.hasBoundaries = () => load().length > 0;
exports.wardNumberAt = (lat, lng) => {
  for (const f of load()) {
    const g = f.geometry; if (!g) continue;
    const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    if (polys.some(p => inPoly(lng, lat, p))) {
      const n = parseInt(f.properties?.[cfg.wardNoProp], 10);
      if (!Number.isNaN(n)) return n;
    }
  }
  return null;
};
exports.geojson = () => ({ type: 'FeatureCollection', features: load() });
