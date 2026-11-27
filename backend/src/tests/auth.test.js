// Exercises the real Express app (in-memory session store) with the User model stubbed: no database needed.
const test = require('node:test'), assert = require('node:assert'), bcrypt = require('bcryptjs');
const User = require('../models/User');
const { createApp } = require('../server');
const math = require('../utils/mathChallenge');

const user = { _id: '64b000000000000000000001', name: 'T', email: 't@x.in', role: 'Admin', active: true, passwordHash: bcrypt.hashSync('pw12345678', 4) };
User.findOne = () => ({ select: async () => user });
User.findById = async () => user;

let srv, base;
test.before(async () => { await new Promise(r => { srv = createApp().listen(0, r); }); base = `http://localhost:${srv.address().port}`; });
test.after(() => srv.close());

const jar = () => { let c = ''; return { async req(path, o = {}) { const r = await fetch(base + path, { ...o, headers: { 'Content-Type': 'application/json', ...(c && { Cookie: c }), ...o.headers } }); const sc = r.headers.get('set-cookie'); if (sc) c = sc.split(';')[0]; return { status: r.status, json: await r.json().catch(() => ({})) }; }, drop() { c = ''; } }; };
const solve = (q) => { const [a, op, b] = q.replace(' = ?', '').split(' '); return { '+': +a + +b, '-': a - b, '×': a * b, '÷': a / b }[op]; };
const login = (j, answer) => j.req('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 't@x.in', password: 'pw12345678', answer }) });

test('generator: all four operations, integer, non-negative answers', () => {
  const seen = new Set();
  for (let i = 0; i < 400; i++) { const { question, answer } = math.generate(); seen.add(question.split(' ')[1]); assert.ok(Number.isInteger(answer) && answer >= 0, question); }
  assert.equal(seen.size, 4);
});
test('login without asking for a challenge is rejected', async () => { const j = jar(); const r = await login(j, '5'); assert.equal(r.status, 400); assert.equal(r.json.code, 'CAPTCHA'); });
test('wrong answer rejected and challenge is single-use', async () => {
  const j = jar(); const ch = (await j.req('/api/auth/challenge')).json; const right = solve(ch.question);
  assert.equal((await login(j, right + 1)).status, 400);
  assert.equal((await login(j, right)).status, 400, 'same challenge must not be reusable after a failed attempt');
});
test('answer is not leaked by the challenge endpoint', async () => { const j = jar(); const r = await j.req('/api/auth/challenge'); assert.deepEqual(Object.keys(r.json).sort(), ['expiresInSeconds', 'question']); });
test('non-numeric / junk answers rejected', async () => { for (const bad of ['abc', '', '1e3', '12 13']) { const j = jar(); await j.req('/api/auth/challenge'); assert.equal((await login(j, bad)).status, 400, bad); } });
test('correct answer logs in; JWT needs the matching session cookie; logout kills it', async () => {
  const j = jar(); const ch = (await j.req('/api/auth/challenge')).json;
  const ok = await login(j, solve(ch.question)); assert.equal(ok.status, 200); assert.ok(ok.json.token);
  const H = { Authorization: `Bearer ${ok.json.token}` };
  assert.equal((await j.req('/api/auth/me', { headers: H })).status, 200);
  const thief = jar(); assert.equal((await thief.req('/api/auth/me', { headers: H })).status, 401, 'token without cookie must fail');
  await j.req('/api/auth/logout', { method: 'POST' });
  assert.equal((await j.req('/api/auth/me', { headers: H })).status, 401, 'token must die with the session');
});
test('wrong password with correct answer -> 401 CREDENTIALS', async () => {
  const j = jar(); const ch = (await j.req('/api/auth/challenge')).json;
  const r = await j.req('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: 't@x.in', password: 'nope', answer: solve(ch.question) }) });
  assert.equal(r.status, 401); assert.equal(r.json.code, 'CREDENTIALS');
});
