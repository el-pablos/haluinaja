/**
 * HaluinAja — Formatting utilities
 *
 * Pure helpers for formatting IDR currency, plain numbers, compact
 * "terjual"-style counts, dates, and related display strings.
 *
 * All money values are IDR integers (no fractional rupiah).
 *
 * @module src/utils/format
 */

/** Indonesian locale for Intl formatters. */
const LOCALE = 'id-ID';

/** Currency formatter using "Rp" prefix and no decimals (IDR is whole-rupiah). */
const idrFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Plain integer number formatter (e.g. 1.234.567). */
const numberFormatter = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Compact notation formatter (e.g. 1,2 rb, 3,4 jt, 5 t). */
const compactFormatter = new Intl.NumberFormat(LOCALE, {
  notation: 'compact',
  compactDisplay: 'short',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

/** DateTime formatter for "12 Mar 2026, 14.30" style. */
const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** Date-only formatter for "12 Mar 2026" style. */
const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** Time-only formatter for "14.30" style. */
const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/**
 * Format an integer IDR amount into a currency string.
 *
 * @example
 * formatIDR(1800000); // "Rp1.800.000"
 * formatIDR(0);       // "Rp0"
 * @param {number} amount - Amount in whole rupiah.
 * @returns {string} Formatted currency string with "Rp" prefix.
 */
export function formatIDR(amount) {
  const value = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return 'Rp' + numberFormatter.format(value);
}

/**
 * Format an integer IDR amount but return only the digits (no "Rp" prefix).
 *
 * @example
 * formatIDRPlain(1800000); // "1.800.000"
 * @param {number} amount - Amount in whole rupiah.
 * @returns {string} Grouped digits with no currency symbol.
 */
export function formatIDRPlain(amount) {
  const value = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return numberFormatter.format(value);
}

/**
 * Format a plain integer with thousands separators.
 *
 * @example
 * formatNumber(1234567); // "1.234.567"
 * @param {number} value - Number to format.
 * @returns {string} Grouped digit string.
 */
export function formatNumber(value) {
  const n = Number.isFinite(value) ? value : 0;
  return numberFormatter.format(n);
}

/**
 * Format a number into compact notation suitable for "X terjual" badges.
 *
 * @example
 * formatCompact(1200);   // "1,2 rb"
 * formatCompact(3400000);// "3,4 jt"
 * formatCompact(5000000000); // "5 t"
 * @param {number} value - Count to compact.
 * @returns {string} Compact notation string.
 */
export function formatCompact(value) {
  const n = Number.isFinite(value) ? value : 0;
  if (n < 1000) return String(Math.trunc(n));
  return compactFormatter.format(n);
}

/**
 * Format a Date (or epoch ms) into a full date+time string.
 *
 * @example
 * formatDateTime(Date.now()); // "12 Mar 2026, 14.30"
 * @param {Date|number} date - Date or epoch milliseconds.
 * @returns {string} Formatted date and time.
 */
export function formatDateTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return dateTimeFormatter.format(d);
}

/**
 * Format a Date (or epoch ms) into a date-only string.
 *
 * @example
 * formatDate(Date.now()); // "12 Mar 2026"
 * @param {Date|number} date - Date or epoch milliseconds.
 * @returns {string} Formatted date.
 */
export function formatDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return dateFormatter.format(d);
}

/**
 * Format a Date (or epoch ms) into a time-only string.
 *
 * @example
 * formatTime(Date.now()); // "14.30"
 * @param {Date|number} date - Date or epoch milliseconds.
 * @returns {string} Formatted time.
 */
export function formatTime(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  return timeFormatter.format(d);
}

/**
 * Produce a human-friendly relative time string (Indonesian).
 *
 * Returns "baru saja", "X menit lalu", "X jam lalu", "X hari lalu",
 * or falls back to a formatted date for older timestamps.
 *
 * @param {Date|number} date - Reference timestamp.
 * @returns {string} Relative time description.
 */
export function formatRelative(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const now = Date.now();
  const diffSec = Math.round((now - d.getTime()) / 1000);

  if (diffSec < 0) return formatDate(d); // future — show absolute
  if (diffSec < 60) return 'Baru saja';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} menit lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return formatDate(d);
}

/**
 * Pluralize a count with an Indonesian noun. Indonesian nouns have no
 * plural inflection, so this simply returns "<count> <noun>".
 *
 * @example
 * pluralize(3, 'item'); // "3 item"
 * @param {number} count - Quantity.
 * @param {string} noun - Noun to append.
 * @returns {string} "<count> <noun>".
 */
export function pluralize(count, noun) {
  return `${Math.max(0, Math.trunc(count))} ${noun}`;
}

export default {
  formatIDR,
  formatIDRPlain,
  formatNumber,
  formatCompact,
  formatDate,
  formatTime,
  formatDateTime,
  formatRelative,
  pluralize,
};
