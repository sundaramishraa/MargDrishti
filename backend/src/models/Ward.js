const { Schema, model } = require('mongoose');
module.exports = model('Ward', new Schema({
  wardNumber: { type: Number, unique: true, required: true },
  wardName: String, zone: String,
  municipalCorporation: { type: String, default: 'MCD' },
  roadAuthorityDefault: { type: String, default: 'MCD' },
  assignedWardOfficer: { type: Schema.Types.ObjectId, ref: 'User' }
}));
