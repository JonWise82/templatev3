/**
 * Date and time formatting utilities
 *
 * @module utils/format
 */

/**
 * Format a date to a localized string
 *
 * @param date - Date to format
 * @param locale - Locale for formatting (default: 'en-GB')
 * @param options - Intl.DateTimeFormatOptions
 * @returns Formatted date string
 *
 * @example
 * formatDate(new Date(), 'en-GB', { dateStyle: 'medium' });
 * // Returns: "29 Oct 2025"
 */
export function formatDate(
  date: Date | string,
  locale = 'en-GB',
  options: Intl.DateTimeFormatOptions = { dateStyle: 'medium' }
): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale, options).format(dateObj);
}

/**
 * Format a date and time to a localized string
 *
 * @param date - Date to format
 * @param locale - Locale for formatting (default: 'en-GB')
 * @returns Formatted date and time string
 *
 * @example
 * formatDateTime(new Date());
 * // Returns: "29 Oct 2025, 14:30"
 */
export function formatDateTime(date: Date | string, locale = 'en-GB'): string {
  return formatDate(date, locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

/**
 * Format a number with locale-specific formatting
 *
 * @param value - Number to format
 * @param locale - Locale for formatting (default: 'en-GB')
 * @param options - Intl.NumberFormatOptions
 * @returns Formatted number string
 *
 * @example
 * formatNumber(1234.56, 'en-GB', { minimumFractionDigits: 2 });
 * // Returns: "1,234.56"
 */
export function formatNumber(
  value: number,
  locale = 'en-GB',
  options: Intl.NumberFormatOptions = {}
): string {
  return new Intl.NumberFormat(locale, options).format(value);
}

/**
 * Format a number as currency
 *
 * @param value - Number to format
 * @param currency - Currency code (default: 'GBP')
 * @param locale - Locale for formatting (default: 'en-GB')
 * @returns Formatted currency string
 *
 * @example
 * formatCurrency(1234.56);
 * // Returns: "£1,234.56"
 */
export function formatCurrency(
  value: number,
  currency = 'GBP',
  locale = 'en-GB'
): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(value);
}

/**
 * Format bytes to human-readable file size
 *
 * @param bytes - Number of bytes
 * @param decimals - Number of decimal places (default: 2)
 * @returns Formatted file size string
 *
 * @example
 * formatFileSize(1024);
 * // Returns: "1.00 KB"
 */
export function formatFileSize(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Get relative time string (e.g., "2 hours ago")
 *
 * @param date - Date to compare
 * @param locale - Locale for formatting (default: 'en-GB')
 * @returns Relative time string
 *
 * @example
 * getRelativeTime(new Date(Date.now() - 3600000));
 * // Returns: "1 hour ago"
 */
export function getRelativeTime(date: Date | string, locale = 'en-GB'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - dateObj.getTime()) / 1000);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  const units: { unit: Intl.RelativeTimeFormatUnit; seconds: number }[] = [
    { unit: 'year', seconds: 31536000 },
    { unit: 'month', seconds: 2592000 },
    { unit: 'week', seconds: 604800 },
    { unit: 'day', seconds: 86400 },
    { unit: 'hour', seconds: 3600 },
    { unit: 'minute', seconds: 60 },
    { unit: 'second', seconds: 1 },
  ];

  for (const { unit, seconds } of units) {
    if (Math.abs(diffInSeconds) >= seconds) {
      const value = Math.floor(diffInSeconds / seconds);
      return rtf.format(-value, unit);
    }
  }

  return rtf.format(0, 'second');
}
