const nodemailer = require('nodemailer');
const cfg = require('../config');
let tx;
const smtpConfigured = () => cfg.smtp.host && cfg.smtp.user && cfg.smtp.pass;
function transport() {
  if (!tx) tx = nodemailer.createTransport({ host: cfg.smtp.host, port: cfg.smtp.port, secure: cfg.smtp.port === 465, auth: { user: cfg.smtp.user, pass: cfg.smtp.pass } });
  return tx;
}
function parseSender(from) {
  const m = String(from || '').match(/^\s*"?([^"<]+?)"?\s*<([^>]+)>\s*$/);
  return m ? { name: m[1].trim(), email: m[2].trim() } : { name: 'MargDrishti', email: String(from).trim() };
}
async function sendViaBrevo({ to, subject, text, html, attachments }) {
  const body = {
    sender: parseSender(cfg.smtp.from),
    to: [{ email: to }],
    subject,
    textContent: text,
    ...(html ? { htmlContent: html } : {}),
    ...(attachments?.length ? {
      attachment: attachments.map(a => ({ name: a.filename, content: Buffer.from(a.content).toString('base64') }))
    } : {})
  };
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': cfg.brevoApiKey, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000)
  });
  if (!r.ok) {
    const err = await r.text().catch(() => '');
    throw new Error(`Brevo API ${r.status}: ${err}`);
  }
  return r.json().catch(() => ({ ok: true }));
}
async function send({ to, subject, text, html, attachments }) {
  if (cfg.brevoApiKey) return sendViaBrevo({ to, subject, text, html, attachments });
  if (!smtpConfigured()) {
    if (cfg.isProd) throw new Error('Email is not configured (set BREVO_API_KEY or SMTP_*)');
    console.log(`\n[DEV EMAIL - SMTP not configured]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
    return { dev: true };
  }
  return transport().sendMail({ from: cfg.smtp.from, to, subject, text, html, attachments });
}
exports.sendOtp = (to, otp) => send({
  to, subject: 'Your MargDrishti verification code',
  text: `Your MargDrishti verification code is ${otp}. It expires in 5 minutes. If you did not request it, ignore this email.`,
  html: `<p>Your MargDrishti verification code is:</p><p style="font-size:26px;letter-spacing:4px"><b>${otp}</b></p><p>It expires in 5 minutes. If you did not request it, ignore this email.</p>`
});
exports.sendConfirmation = (c, pdf) => {
  const link = `${cfg.appUrl}/track?id=${c.ticketId}`;
  return send({
    to: c.citizenEmail, subject: `Complaint registered: ${c.ticketId}`,
    text: `Dear ${c.citizenName},\n\nYour pothole complaint has been registered.\nTicket ID: ${c.ticketId}\nLocation: ${[c.address?.line, c.address?.locality, c.ward].filter(Boolean).join(', ')}\nPotholes (AI estimate): ${c.totalPotholes}\nTrack: ${link}\n\nA PDF report is attached. MargDrishti is a project platform and not an official government service.`,
    attachments: pdf ? [{ filename: `${c.ticketId}.pdf`, content: pdf }] : []
  });
};
