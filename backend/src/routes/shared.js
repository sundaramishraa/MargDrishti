const Complaint = require('../models/Complaint');
const { TICKET_RE } = require('../utils/ticket');

const inspStatus = (c) => (['Rejected'].includes(c.status) ? 'Closed - not confirmed' : ['Inspection in Progress'].includes(c.status) ? 'In progress' : c.inspection?.date ? 'Completed' : c.assignedInspector ? 'Assigned' : 'Not yet assigned');
const repairStatus = (c) => (c.status === 'Resolved' ? 'Completed' : c.status === 'Repair in Progress' ? 'In progress' : c.status === 'Repair Scheduled' ? 'Scheduled' : c.status === 'Reopened' ? 'Reopened' : 'Not started');

// What the public may see. No email, phone, internal notes or staff identities.
exports.publicView = (c) => ({
  ticketId: c.ticketId, createdAt: c.createdAt, status: c.status,
  location: { lat: +c.location.coordinates[1].toFixed(5), lng: +c.location.coordinates[0].toFixed(5) },
  address: { line: c.address?.line, locality: c.address?.locality, city: c.address?.city, postcode: c.address?.postcode },
  ward: c.ward, wardNumber: c.wardNumber, zone: c.zone, roadAuthority: c.roadAuthority,
  totalPotholes: c.totalPotholes, severity: c.inspection?.verifiedSeverity || c.severity, severityIsAiEstimate: !c.inspection?.verifiedSeverity,
  inspectionStatus: inspStatus(c), repairStatus: repairStatus(c), expectedRepairDate: c.repair?.expectedCompletion,
  timeline: c.timeline.filter(t => t.public).map(t => ({ status: t.status, note: t.note, at: t.at })),
  media: c.media.map(m => ({ kind: m.kind, url: m.url, annotatedUrl: m.annotatedUrl })),
  inspectionPhotos: c.inspection?.photos || [], beforePhotos: c.repair?.beforePhotos || [], afterPhotos: c.repair?.afterPhotos || [],
  latestRemark: c.repair?.publicNote || undefined
});

// Staff view: everything except hashed/secret values. Citizen contact only for Admin.
exports.staffView = (c, role) => {
  const o = c.toObject();
  if (role !== 'Admin') { delete o.citizenEmail; delete o.citizenPhone; }
  if (role === 'Inspector' && o.inspection) delete o.inspection.internalNotes;
  return o;
};

exports.findByTicket = async (ticketId) => {
  const id = String(ticketId || '').toUpperCase();
  if (!TICKET_RE.test(id)) { const e = new Error('Invalid ticket ID'); e.status = 400; throw e; }
  const c = await Complaint.findOne({ ticketId: id });
  if (!c) { const e = new Error('Complaint not found'); e.status = 404; throw e; }
  return c;
};
