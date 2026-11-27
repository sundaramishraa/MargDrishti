// Storage abstraction: local disk (dev) or Cloudinary (deployment).
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const cfg = require('../config');

async function saveLocal(buffer, folder, ext) {
  const dir = path.join(cfg.uploadsDir, folder);
  await fs.mkdir(dir, { recursive: true });
  const name = `${crypto.randomBytes(12).toString('hex')}.${ext}`;
  await fs.writeFile(path.join(dir, name), buffer);
  return `/uploads/${folder}/${name}`;
}

async function saveCloudinary(buffer, folder, ext, mime) {
  const { name, key, secret } = cfg.cloudinary;
  if (!name || !key || !secret) throw new Error('Cloudinary is not configured');
  const timestamp = Math.floor(Date.now() / 1000);
  const f = `margdrishti/${folder}`;
  const signature = crypto.createHash('sha1').update(`folder=${f}&timestamp=${timestamp}${secret}`).digest('hex');
  const fd = new FormData();
  fd.append('file', new Blob([buffer], { type: mime }), `file.${ext}`);
  fd.append('api_key', key); fd.append('timestamp', String(timestamp)); fd.append('folder', f); fd.append('signature', signature);
  const r = await fetch(`https://api.cloudinary.com/v1_1/${name}/auto/upload`, { method: 'POST', body: fd });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error?.message || 'Cloudinary upload failed');
  return j.secure_url;
}

exports.save = (buffer, { folder = 'misc', ext = 'jpg', mime = 'application/octet-stream' } = {}) =>
  cfg.storage === 'cloudinary' ? saveCloudinary(buffer, folder, ext, mime) : saveLocal(buffer, folder, ext);

exports.readBuffer = async (url) => {
  if (/^https?:\/\//.test(url)) { const r = await fetch(url); return Buffer.from(await r.arrayBuffer()); }
  const p = path.resolve(cfg.uploadsDir, '.' + url.replace(/^\/uploads/, ''));
  if (!p.startsWith(cfg.uploadsDir)) throw new Error('bad path');
  return fs.readFile(p);
};
