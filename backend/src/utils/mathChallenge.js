// Random arithmetic question for the login form. The answer never leaves the server:
// it is stored in the user's server-side session and checked there (single use, 5-minute expiry).
const crypto = require('crypto');
const r = (a, b) => crypto.randomInt(a, b + 1);

exports.generate = () => {
  const op = ['+', '-', '×', '÷'][r(0, 3)];
  let a, b, answer;
  if (op === '+') { a = r(10, 99); b = r(10, 99); answer = a + b; }
  else if (op === '-') { a = r(20, 99); b = r(1, a - 1); answer = a - b; }          // never negative
  else if (op === '×') { a = r(2, 12); b = r(2, 12); answer = a * b; }
  else { b = r(2, 12); answer = r(2, 12); a = b * answer; }                          // always a whole number
  return { question: `${a} ${op} ${b} = ?`, answer };
};

// Returns true only for a matching integer answer. Always consumes the challenge.
exports.verify = (session, given, now = Date.now()) => {
  const ch = session.math; delete session.math;
  if (!ch || now > ch.exp) return false;
  const s = String(given ?? '').trim();
  if (!/^-?\d{1,6}$/.test(s)) return false;
  return Number(s) === ch.answer;
};
