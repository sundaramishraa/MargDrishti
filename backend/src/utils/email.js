const nodemailer = require('nodemailer');
const cfg = require('../config');
let tx;
const configured = () => cfg.smtp.host && cfg.smtp.user && cfg.smtp.pass;
function transport() {
  if (!tx) tx = nodemailer.createTransport({ host: cfg.smtp.host, port: cfg.smtp.port, secure: cfg.smtp.port === 465, auth: { user: cfg.smtp.user, pass: cfg.smtp.pass } });
  return tx;
}
async function send({ to, subject, text, html, attachments }) {
  if (!configured()) {
    if (cfg.isProd) throw new Error('SMTP is not configured');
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
