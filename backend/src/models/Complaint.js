const { Schema, model } = require('mongoose');
const STATUSES = [
  'Submitted',
  'AI Analysis Completed',
  'Pending Verification',
  'Assigned to Inspector',
  'Assigned to Authority',
  'Inspection in Progress',
  'Verified',
  'Assigned to Ward Officer',
  'Repair Scheduled',
  'Repair in Progress',
  'In Progress',
  'Repair Completed',
  'Reinspection Required',
  'Resolved',
  'Closed',
  'Rejected',
  'Reopened'
];
const SEVERITIES = ['minor', 'moderate', 'severe', 'critical', 'unassessed'];
const Timeline = new Schema({ status: String, note: String, public: { type: Boolean, default: true }, by: String, at: { type: Date, default: Date.now } }, { _id: false });
const Media = new Schema({ kind: { type: String, enum: ['image', 'video'] }, url: String, annotatedUrl: String, totalPotholes: Number, detections: [Schema.Types.Mixed], frameSummary: [Schema.Types.Mixed], width: Number, height: Number }, { _id: false });
const Complaint = new Schema({
  ticketId: { type: String, unique: true, index: true },
  citizenName: String, citizenEmail: String, citizenPhone: String, description: String,
  media: [Media],
  totalPotholes: { type: Number, default: 0 },
  severity: { type: String, enum: SEVERITIES, default: 'unassessed' },
  severityIsAiEstimate: { type: Boolean, default: true },
  confidence: Number, aiAvailable: Boolean,
  location: { type: { type: String, enum: ['Point'], default: 'Point' }, coordinates: [Number] }, // [lng, lat]
  locationAccuracyM: Number,
  address: { line: String, locality: String, city: String, district: String, state: String, postcode: String, country: String },
  ward: String, wardNumber: Number, zone: String, municipalCorporation: String,
  roadAuthority: { type: String, enum: ['MCD', 'PWD Delhi', 'NDMC', 'DDA', 'NHAI', 'Other'], default: 'MCD' },
  priority: { type: String, enum: ['low', 'normal', 'high', 'urgent'], default: 'normal' },
  assignedInspector: { type: Schema.Types.ObjectId, ref: 'User' },
  assignedWardOfficer: { type: Schema.Types.ObjectId, ref: 'User' },
  assignedRepairTeam: String,
  status: { type: String, enum: STATUSES, default: 'Submitted', index: true },
  inspection: { notes: String, verifiedSeverity: String, confirmedPotholes: Number, aiCorrect: Boolean, dimensions: { lengthCm: Number, widthCm: Number, depthCm: Number }, recommendation: String, photos: [String], date: Date, internalNotes: String },
  repair: { team: String, scheduledDate: Date, expectedCompletion: Date, beforePhotos: [String], afterPhotos: [String], notes: String, publicNote: String, completedAt: Date },
  dueAt: Date,
  timeline: [Timeline],
  resolvedAt: Date
}, { timestamps: true });
Complaint.index({ location: '2dsphere' });
Complaint.index({ wardNumber: 1, status: 1 });
module.exports = model('Complaint', Complaint);
module.exports.STATUSES = STATUSES;
module.exports.SEVERITIES = SEVERITIES;
