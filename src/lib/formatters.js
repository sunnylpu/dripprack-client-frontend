/**
 * Centralized Currency & Formatting Engine for DripRack
 * Configurable USD to INR conversion rate with clean retail rounding (ends in 9 or 99)
 * Formats using native Indian number system (en-IN: lakhs & thousands, e.g. ₹1,29,999)
 */

export const CURRENCY_CONFIG = {
  currency: 'INR',
  locale: 'en-IN',
  symbol: '₹',
  usdToInrRate: 85, // Single config value to adjust the conversion rate
  freeShippingThresholdRupees: 1999, // ₹1,999 Free Shipping threshold
  cleanRetailRounding: true // Rounds retail prices cleanly to endings like 99 or 49
};

/**
 * Converts USD cents to clean Indian Rupees
 * @param {number} usdCents - Amount in USD cents (e.g. 4900 for $49.00)
 * @param {number} rate - Exchange rate (default: CURRENCY_CONFIG.usdToInrRate)
 * @returns {number} Converted and rounded INR amount
 */
export function setPricingRate(rate) {
  const num = Number(rate);
  if (Number.isFinite(num) && num >= 1 && num <= 1000) {
    CURRENCY_CONFIG.usdToInrRate = num;
  }
}

export function convertUsdCentsToInr(usdCents, rate = CURRENCY_CONFIG.usdToInrRate) {
  if (typeof usdCents !== 'number' || isNaN(usdCents) || usdCents <= 0) {
    return 0;
  }

  const dollars = usdCents / 100;
  const rawRupees = dollars * rate;

  if (!CURRENCY_CONFIG.cleanRetailRounding) {
    return Math.round(rawRupees);
  }

  // Clean retail rounding:
  // Under ₹1,000 -> round to nearest 10 minus 1 (e.g. 499, 799, 899)
  // ₹1,000 and above -> round to nearest 100 minus 1 (e.g. 1,999, 3,999, 36,999)
  if (rawRupees < 1000) {
    return Math.max(99, Math.round(rawRupees / 10) * 10 - 1);
  }

  return Math.round(rawRupees / 100) * 100 - 1;
}

/**
 * Single sitewide formatPrice utility using Intl.NumberFormat('en-IN')
 * @param {number} amount - Price amount
 * @param {boolean} isCents - True if amount is passed as USD cents, False if already in INR rupees
 * @returns {string} Cleanly formatted INR string (e.g. "₹3,999")
 */
export function formatPrice(amount, isCents = true) {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '—';
  }

  const rupees = isCents ? convertUsdCentsToInr(amount) : amount;

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(rupees);
  } catch {
    return `₹${Math.round(rupees).toLocaleString('en-IN')}`;
  }
}

/**
 * Backward-compatible alias for existing components calling formatCents()
 * Automatically routes through formatPrice() with INR en-IN formatting
 */
export function formatCents(cents) {
  return formatPrice(cents, true);
}

/**
 * Formats counts and integer numbers with Indian / standard number separators
 * @param {number} n
 * @returns {string}
 */
export function formatNumber(n) {
  if (typeof n !== 'number' || isNaN(n)) return '0';
  return new Intl.NumberFormat('en-IN').format(n);
}
