const { Schema, model } = require('mongoose');
module.exports = model('Otp', new Schema({
  email: { type: String, required: true, index: true },
  otpHash: String, attempts: { type: Number, default: 0 }, verified: { type: Boolean, default: false },
  expiresAt: { type: Date, index: { expires: 0 } }, createdAt: { type: Date, default: Date.now }
}));
