const { Schema, model } = require('mongoose');

const PotholeDetectionSchema = new Schema({
  potholeId: { type: String, required: true },
  trackId: Number,
  confidence: { type: Number, required: true },
  severity: { type: String, enum: ['minor', 'moderate', 'severe', 'critical'], default: 'moderate' },
  timeSeconds: { type: Number, default: 0 },
  frameNumber: Number,
  bbox: [Number], // [x1, y1, x2, y2]
  imageUrl: String,
  coordinates: [Number], // [lng, lat]
  gpsStatus: { type: String, enum: ['Synchronized', 'Interpolated', 'Unsynchronized'], default: 'Unsynchronized' },
  sensorData: {
    speedKmh: Number,
    headingDeg: Number,
    accelX: Number,
    accelY: Number,
    accelZ: Number,
    vibrationG: Number
  },
  wardNumber: Number,
  wardName: String,
  roadAuthority: { type: String, default: 'Pending Verification' },
  assignedTicketId: String,
  verifiedByInspector: { type: Boolean, default: true }
}, { _id: false });

const SurveyReportSchema = new Schema({
  sessionId: { type: String, required: true, unique: true, index: true },
  inspector: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  inspectorName: String,
  vehicleReg: { type: String, default: 'DL-01-MD-2026' },
  files: {
    video: {
      originalName: String,
      storagePath: String,
      sizeBytes: Number,
      durationSeconds: Number,
      fps: Number
    },
    gpx: {
      originalName: String,
      storagePath: String,
      sizeBytes: Number,
      distanceKm: Number,
      trackPointsCount: Number
    },
    csv: {
      originalName: String,
      storagePath: String,
      sizeBytes: Number,
      rowCount: Number
    }
  },
  detections: [PotholeDetectionSchema],
  summary: {
    totalPotholes: { type: Number, default: 0 },
    severityBreakdown: {
      minor: { type: Number, default: 0 },
      moderate: { type: Number, default: 0 },
      severe: { type: Number, default: 0 },
      critical: { type: Number, default: 0 }
    },
    gpsSyncRate: { type: Number, default: 0 }, // percentage
    distanceCoveredKm: { type: Number, default: 0 }
  },
  generatedTickets: [{
    ticketId: { type: String, required: true },
    wardNumber: Number,
    wardName: String,
    roadAuthority: String,
    potholesCount: Number,
    status: { type: String, default: 'Submitted' }
  }],
  status: {
    type: String,
    enum: ['Submitted', 'Pending Verification', 'Assigned to Authority', 'In Progress', 'Repair Completed', 'Reinspection Required', 'Closed'],
    default: 'Submitted',
    index: true
  },
  idempotencyKey: { type: String, unique: true, sparse: true, index: true },
  auditHistory: [{
    action: String,
    by: String,
    at: { type: Date, default: Date.now },
    details: Schema.Types.Mixed
  }]
}, { timestamps: true });

module.exports = model('SurveyReport', SurveyReportSchema);
