// Server-side record of AI results so a citizen cannot submit fabricated detections.
const { Schema, model } = require('mongoose');
module.exports = model('Analysis', new Schema({
  files: [Schema.Types.Mixed],
  totalPotholes: Number, severity: String, maxConfidence: Number, aiAvailable: Boolean,
  gps: { lat: Number, lng: Number, source: String },
  consumed: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, expires: 86400 }
}));
