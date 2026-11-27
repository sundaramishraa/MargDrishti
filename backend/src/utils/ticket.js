const crypto = require('crypto');
exports.newTicketId = () => `MD-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
exports.TICKET_RE = /^MD-\d{4}-[0-9A-F]{6}$/;
