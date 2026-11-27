export const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
export const media = (u?: string) => (!u ? '' : u.startsWith('http') || u.startsWith('data:') ? u : API + u);
const TOKEN_KEY = 'md_token';
export const getToken = () => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY));
export const setToken = (t: string | null) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export class ApiError extends Error { status: number; constructor(m: string, s: number) { super(m); this.status = s; } }

export async function api<T = any>(path: string, opts: { method?: string; body?: any; form?: FormData; auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (opts.body) headers['Content-Type'] = 'application/json';
  const t = getToken(); if (opts.auth !== false && t) headers.Authorization = `Bearer ${t}`;
  let r: Response;
  try { r = await fetch(API + path, { credentials: 'include', method: opts.method || (opts.body || opts.form ? 'POST' : 'GET'), headers, body: opts.form || (opts.body ? JSON.stringify(opts.body) : undefined) }); }
  catch { throw new ApiError('Cannot reach the server. Check your connection and try again.', 0); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new ApiError(j.error || `Request failed (${r.status})`, r.status);
  return j as T;
}

// Upload with progress (fetch cannot report upload progress).
export function upload<T = any>(path: string, form: FormData, onProgress: (pct: number) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest();
    x.open('POST', API + path); x.withCredentials = true;
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    x.onload = () => { let j: any = {}; try { j = JSON.parse(x.responseText); } catch {} x.status < 300 ? resolve(j) : reject(new ApiError(j.error || `Upload failed (${x.status})`, x.status)); };
    x.onerror = () => reject(new ApiError('Cannot reach the server. Check your connection and try again.', 0));
    x.timeout = 12 * 60 * 1000; x.ontimeout = () => reject(new ApiError('Analysis timed out. Try a shorter video.', 0));
    x.send(form);
  });
}

export async function downloadAuthed(path: string, filename: string) {
  const r = await fetch(API + path, { credentials: 'include', headers: { Authorization: `Bearer ${getToken()}` } });
  if (!r.ok) throw new ApiError('Download failed', r.status);
  const url = URL.createObjectURL(await r.blob()); const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}
