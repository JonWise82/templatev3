/**
 * Common validation utilities
 *
 * @module utils/validation
 */

/**
 * Check if a string is a valid email address
 *
 * @param email - Email address to validate
 * @returns True if valid email, false otherwise
 *
 * @example
 * isValidEmail('user@example.com'); // true
 * isValidEmail('invalid'); // false
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Check if a string is a valid URL
 *
 * @param url - URL to validate
 * @returns True if valid URL, false otherwise
 *
 * @example
 * isValidUrl('https://example.com'); // true
 * isValidUrl('not-a-url'); // false
 */
export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if a value is empty (null, undefined, empty string, empty array, empty object)
 *
 * @param value - Value to check
 * @returns True if empty, false otherwise
 *
 * @example
 * isEmpty(null); // true
 * isEmpty(''); // true
 * isEmpty([]); // true
 * isEmpty({}); // true
 * isEmpty('text'); // false
 */
export function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim().length === 0;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object') return Object.keys(value).length === 0;
  return false;
}

/**
 * Sanitize a string by removing HTML tags
 *
 * @param str - String to sanitize
 * @returns Sanitized string
 *
 * @example
 * sanitizeHtml('<script>alert("xss")</script>Hello');
 * // Returns: "Hello"
 */
export function sanitizeHtml(str: string): string {
  const withoutScripts = str.replace(
    /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
    ''
  );
  return withoutScripts.replace(/<[^>]*>/g, '');
}

/**
 * Truncate a string to a maximum length
 *
 * @param str - String to truncate
 * @param maxLength - Maximum length
 * @param suffix - Suffix to add if truncated (default: '...')
 * @returns Truncated string
 *
 * @example
 * truncate('This is a long string', 10);
 * // Returns: "This is a..."
 */
export function truncate(
  str: string,
  maxLength: number,
  suffix = '...'
): string {
  if (str.length <= maxLength) return str;
  return str.substring(0, maxLength - suffix.length) + suffix;
}
