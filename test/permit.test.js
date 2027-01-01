'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { createReference, validatePermit } = require('../src/permit');

test('creates a novelty permit for a valid category', () => {
  const result = validatePermit({ category: 'snacking', applicant: 'A Citizen', duration: 'One afternoon' });
  assert.equal(result.ok, true);
  assert.equal(result.permit.category, 'Unscheduled Snacking');
  assert.match(result.permit.reference, /^BPA-\d{4}-[A-Z0-9]{6}$/);
});
test('reference number is deterministic from applicant, activity and UTC date', () => {
  const issuedAt = '2027-01-01T12:34:56.000Z';
  const first = createReference('A Citizen', 'Unscheduled Snacking', issuedAt);
  const second = createReference('A Citizen', 'Unscheduled Snacking', issuedAt);
  assert.equal(first, second);
  assert.match(first, /^BPA-2027-[A-F0-9]{10}$/);
  assert.notEqual(first, createReference('Another Citizen', 'Unscheduled Snacking', issuedAt));
  assert.notEqual(first, createReference('A Citizen', 'Extended Napping', issuedAt));
});

test('rejects unknown categories', () => {
  assert.equal(validatePermit({ category: 'official' }).ok, false);
});
test('uses a generic applicant when name is blank', () => {
  const result = validatePermit({ category: 'doing-nothing', applicant: '   ' });
  assert.equal(result.permit.applicant, 'A Concerned Citizen');
});
test('strips angle brackets and limits optional details', () => {
  const result = validatePermit({ category: 'other', customActivity: 'Testing input cleanup', details: '<script>alert(1)</script>' + 'x'.repeat(200) });
  assert.equal(result.ok, true);
  assert.ok(!result.permit.details.includes('<'));
  assert.ok(result.permit.details.length <= 160);
});
test('falls back to a permitted duration', () => {
  const result = validatePermit({ category: 'napping', duration: 'forever' });
  assert.equal(result.permit.duration, 'A moment');
});
test('accepts a visitor-defined harmless activity under Other', () => {
  const result = validatePermit({ category: 'other', customActivity: 'Holding a meeting with my houseplants' });
  assert.equal(result.ok, true);
  assert.equal(result.permit.category, 'Holding a meeting with my houseplants');
  assert.equal(result.permit.authority, 'General Department of Pointless Matters');
});
test('requires a custom activity when Other is selected', () => {
  const result = validatePermit({ category: 'other', customActivity: '   ' });
  assert.equal(result.ok, false);
});
