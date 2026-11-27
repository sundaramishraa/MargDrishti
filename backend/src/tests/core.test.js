const test = require('node:test'), assert = require('node:assert');
const sev = require('../utils/severity'), { sniff } = require('../utils/files'), { TICKET_RE, newTicketId } = require('../utils/ticket');
const { wardNumberAt } = require('../utils/ward');
const { normalizeAddress } = require('../utils/geo');

test('severity from box area', () => {
  const d = (a) => ({ bbox: [0, 0, Math.sqrt(a * 100), Math.sqrt(a * 100)], confidence: 0.9 }); // 100x100 image: a% area = a*100 px²
  assert.equal(sev.overall([d(0.5)], { width: 100, height: 100 }), 'minor');
  assert.equal(sev.overall([d(2)], { width: 100, height: 100 }), 'moderate');
  assert.equal(sev.overall([d(6)], { width: 100, height: 100 }), 'severe');
  assert.equal(sev.overall([d(12)], { width: 100, height: 100 }), 'critical');
  assert.equal(sev.overall([], { width: 1, height: 1 }), 'unassessed');
});
test('low confidence never escalates beyond moderate', () => {
  assert.equal(sev.overall([{ bbox: [0, 0, 90, 90], confidence: 0.3 }], { width: 100, height: 100 }), 'moderate');
});
test('ticket ids', () => { for (let i = 0; i < 50; i++) assert.match(newTicketId(), TICKET_RE); });
test('file sniffing rejects fakes', () => {
  assert.equal(sniff(Buffer.from('<html>not an image at all')), null);
  assert.equal(sniff(Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20)])).kind, 'image');
});
test('ward lookup returns null without boundary data', () => { assert.equal(wardNumberAt(28.61, 77.2), null); });
test('reverse geocoding maps a named landmark and locality into address fields', () => {
  const address = normalizeAddress({
    name: 'Chor Minar',
    display_name: 'Chor Minar, Hauz Khas, Delhi, 110016, India',
    address: { tourism: 'Chor Minar', road: 'Sri Krishna Chaitanya Mahaprabhu Marg', suburb: 'Hauz Khas', city: 'Delhi', state: 'Delhi', postcode: '110016' }
  });
  assert.equal(address.locality, 'Chor Minar');
  assert.equal(address.city, 'Delhi');
  assert.equal(address.district, 'Hauz Khas');
  assert.equal(address.postcode, '110016');
});
