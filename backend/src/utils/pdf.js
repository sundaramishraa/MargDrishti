const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const cfg = require('../config');
const storage = require('./storage');
const NAVY = '#0b2a5b', SAFFRON = '#e8871e';

async function img(doc, url, x, y, w, h) {
  try {
    if (!url) return;
    doc.image(await storage.readBuffer(url), x, y, { fit: [w, h] });
  } catch { doc.fontSize(8).fillColor('#888').text('[image unavailable]', x, y); }
}

exports.buildPdf = async (c) => {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  const chunks = []; doc.on('data', d => chunks.push(d));
  const done = new Promise(r => doc.on('end', () => r(Buffer.concat(chunks))));
  const link = `${cfg.appUrl}/track?id=${c.ticketId}`;

  doc.rect(0, 0, 595, 70).fill(NAVY); doc.rect(0, 70, 595, 4).fill(SAFFRON);
  doc.fillColor('#fff').fontSize(22).font('Helvetica-Bold').text('MargDrishti', 40, 20);
  doc.fontSize(10).font('Helvetica').text('Smart Roads. Safer Delhi.  |  Road Damage Complaint Report', 40, 48);
  doc.fillColor('#000').fontSize(16).font('Helvetica-Bold').text(`Ticket ID: ${c.ticketId}`, 40, 90);
  doc.font('Helvetica').fontSize(10).fillColor('#444').text(`Submitted: ${new Date(c.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST   |   Status: ${c.status}`, 40, 112);
  doc.image(await QRCode.toBuffer(link, { margin: 1, width: 140 }), 460, 84, { width: 90 });
  doc.fontSize(7).text('Scan to track', 475, 176);

  const rows = [
    ['Citizen', c.citizenName], ['Potholes (AI estimate)', String(c.totalPotholes)],
    ['Severity (AI estimate)', c.severity + (c.severityIsAiEstimate ? ' - preliminary' : ' - verified')],
    ['Top detection confidence', c.confidence != null ? `${Math.round(c.confidence * 100)}%` : 'n/a'],
    ['Coordinates', `${c.location.coordinates[1].toFixed(6)}, ${c.location.coordinates[0].toFixed(6)}`],
    ['Address', [c.address?.line, c.address?.locality, c.address?.city, c.address?.state, c.address?.postcode].filter(Boolean).join(', ')],
    ['Ward / Zone', `${c.wardNumber} - ${c.ward} / ${c.zone}`], ['Road authority', c.roadAuthority],
    ['Description', c.description || '-']
  ];
  let y = 195;
  for (const [k, v] of rows) {
    doc.font('Helvetica-Bold').fontSize(9).fillColor(NAVY).text(k, 40, y, { width: 150 });
    doc.font('Helvetica').fillColor('#000').text(v || '-', 195, y, { width: 360 });
    y = Math.max(y + 16, doc.y + 4);
  }
  y += 8;
  const firstImg = c.media.find(m => m.kind === 'image');
  if (firstImg) {
    if (y > 520) { doc.addPage(); y = 40; }
    doc.font('Helvetica-Bold').fillColor(NAVY).fontSize(10).text('Uploaded photograph', 40, y).text('AI annotated image', 310, y);
    await img(doc, firstImg.url, 40, y + 14, 245, 170); await img(doc, firstImg.annotatedUrl, 310, y + 14, 245, 170);
    y += 195;
  }
  if (y > 640) { doc.addPage(); y = 40; }
  doc.font('Helvetica-Bold').fillColor(NAVY).fontSize(10).text('Complaint timeline', 40, y); y += 16;
  for (const t of c.timeline.filter(t => t.public)) {
    if (y > 740) { doc.addPage(); y = 40; }
    doc.font('Helvetica').fontSize(8.5).fillColor('#000').text(`${new Date(t.at).toLocaleDateString('en-IN')}  -  ${t.status}${t.note ? ': ' + t.note : ''}`, 40, y, { width: 515 });
    y = doc.y + 3;
  }
  if (y > 730) { doc.addPage(); y = 40; }
  doc.font('Helvetica-Oblique').fontSize(8).fillColor('#a33').text(
    'AI-generated pothole detection and severity estimates are preliminary and should be verified through physical inspection. MargDrishti is a project platform and is not an official service of the Government of Delhi or any municipal authority.',
    40, y + 10, { width: 515 });
  doc.end();
  return done;
};
