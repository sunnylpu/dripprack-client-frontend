import test from 'node:test';
import assert from 'node:assert/strict';

test('E.164 phone helper formats Indian numbers cleanly', () => {
  const formatE164Phone = (rawPhone, code = '+91') => {
    const cleaned = rawPhone.replace(/[\s\-()]/g, '');
    if (cleaned.startsWith('+')) return cleaned;
    const digitsOnly = cleaned.replace(/\D/g, '');
    return `${code}${digitsOnly}`;
  };

  assert.equal(formatE164Phone('98765 43210', '+91'), '+919876543210');
  assert.equal(formatE164Phone('+919876543210', '+91'), '+919876543210');
  assert.equal(formatE164Phone('(555) 123-4567', '+1'), '+15551234567');
});
