// Nominatim proxy with caching and a 1 request/second throttle (OSM usage policy).
const cache = new Map();
let chain = Promise.resolve();
const UA = 'MargDrishti/1.0 (civic project)';
const throttled = (fn) => (chain = chain.then(fn, fn).then(async (v) => { await new Promise(r => setTimeout(r, 1100)); return v; }, async (e) => { await new Promise(r => setTimeout(r, 1100)); throw e; }));

async function nominatim(path) {
  const hit = cache.get(path);
  if (hit && hit.exp > Date.now()) return hit.v;
  const r = await throttled(() => fetch(`https://nominatim.openstreetmap.org${path}`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en' }, signal: AbortSignal.timeout(10000) }));
  if (!r.ok) throw new Error(`geocoder ${r.status}`);
  const v = await r.json();
  if (cache.size > 2000) cache.clear();
  cache.set(path, { v, exp: Date.now() + 24 * 3600 * 1000 });
  return v;
}
exports.normalizeAddress = (j) => {
  const a = j.address || {};
  return {
    line: [a.house_number, a.road].filter(Boolean).join(' '),
    locality: a.building || a.tourism || a.amenity || a.leisure || a.neighbourhood || a.quarter || a.suburb || a.village || '',
    city: a.city || a.town || a.state_district || 'Delhi',
    district: a.suburb || a.state_district || a.county || '', state: a.state || '', postcode: a.postcode || '', country: a.country || '',
    display: j.display_name || ''
  };
};
exports.reverse = async (lat, lng) => {
  const j = await nominatim(`/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${lat.toFixed(5)}&lon=${lng.toFixed(5)}`);
  return exports.normalizeAddress(j);
};
exports.search = async (q) => {
  const j = await nominatim(`/search?format=jsonv2&limit=6&countrycodes=in&bounded=1&viewbox=76.83,28.90,77.35,28.40&q=${encodeURIComponent(q)}`);
  return j.map(x => ({ name: x.display_name, lat: +x.lat, lng: +x.lon }));
};
