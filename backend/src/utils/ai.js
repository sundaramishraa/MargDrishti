const cfg = require('../config');
async function post(path, buffer, name, mime, timeout) {
  const fd = new FormData();
  fd.append('file', new Blob([buffer], { type: mime }), name);
  const r = await fetch(cfg.aiUrl + path, { method: 'POST', body: fd, signal: AbortSignal.timeout(timeout) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.detail || `AI service error ${r.status}`);
  return j;
}
exports.detectImage = (b, n, m) => post('/detect/image', b, n, m, 180000);
exports.detectVideo = (b, n, m) => post('/detect/video', b, n, m, 10 * 60000);
exports.fetchOutput = async (p) => { const r = await fetch(cfg.aiUrl + p, { signal: AbortSignal.timeout(120000) }); if (!r.ok) throw new Error('fetch output failed'); return Buffer.from(await r.arrayBuffer()); };
