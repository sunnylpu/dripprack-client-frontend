/**
 * Formats non-negative integer cents into major currency representation
 * @param {number} cents Integer minor currency units (cents)
 * @param {string} currency ISO currency code (default: USD)
 * @returns {string} Formatted currency string
 */
export function formatCents(cents, currency = 'USD') {
  if (typeof cents !== 'number' || isNaN(cents)) {
    return '—';
  }

  const dollars = cents / 100;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(dollars);
  } catch {
    return `$${dollars.toFixed(2)}`;
  }
}

/**
 * Formats counts and integer numbers with thousands separators
 * @param {number} n
 * @returns {string}
 */
export function formatNumber(n) {
  if (typeof n !== 'number' || isNaN(n)) return '0';
  return new Intl.NumberFormat('en-US').format(n);
}

