import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCents, formatNumber } from '../src/lib/formatters.js';

test('formatCents formats non-negative integer cents properly', () => {
  assert.equal(formatCents(12000), '$120.00');
  assert.equal(formatCents(0), '$0.00');
  assert.equal(formatCents(450), '$4.50');
  assert.equal(formatCents(NaN), '—');
  assert.equal(formatCents(undefined), '—');
});

test('formatNumber formats integers with thousands separator', () => {
  assert.equal(formatNumber(1000), '1,000');
  assert.equal(formatNumber(24), '24');
  assert.equal(formatNumber(NaN), '0');
});
