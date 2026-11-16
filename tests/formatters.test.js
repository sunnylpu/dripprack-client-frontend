import test from 'node:test';
import assert from 'node:assert/strict';
import { formatCents, formatPrice, formatNumber } from '../src/lib/formatters.js';

test('formatPrice & formatCents formats Indian Rupee (₹) with clean retail rounding', () => {
  assert.equal(formatCents(12000), '₹10,199');
  assert.equal(formatCents(0), '₹0');
  assert.equal(formatCents(450), '₹379');
  assert.equal(formatCents(NaN), '—');
  assert.equal(formatCents(undefined), '—');
  assert.equal(formatPrice(1999, false), '₹1,999');
});

test('formatNumber formats integers with thousands separator', () => {
  assert.equal(formatNumber(1000), '1,000');
  assert.equal(formatNumber(24), '24');
  assert.equal(formatNumber(NaN), '0');
});
