const { Schema, model } = require('mongoose');
module.exports = model('AuditLog', new Schema({
  actor: { type: Schema.Types.ObjectId, ref: 'User' }, actorName: String, role: String,
  action: String, target: String, meta: Schema.Types.Mixed, createdAt: { type: Date, default: Date.now }
}));
