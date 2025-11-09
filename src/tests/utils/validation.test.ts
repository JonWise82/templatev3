import { describe, expect, it } from 'vitest';

import {
  isEmpty,
  isValidEmail,
  isValidUrl,
  sanitizeHtml,
  truncate,
} from '@/utils/validation';

describe('Validation Utilities', () => {
  describe('isValidEmail', () => {
    it('returns true for valid email addresses', () => {
      expect(isValidEmail('user@example.com')).toBe(true);
      expect(isValidEmail('first.last+alias@sub.domain.co.uk')).toBe(true);
    });

    it('returns false for invalid email addresses', () => {
      expect(isValidEmail('not-an-email')).toBe(false);
      expect(isValidEmail('missing-domain@')).toBe(false);
      expect(isValidEmail('missing@tld')).toBe(false);
    });
  });

  describe('isValidUrl', () => {
    it('returns true for valid URLs', () => {
      expect(isValidUrl('https://example.com')).toBe(true);
      expect(isValidUrl('http://localhost:3000/path?query=1')).toBe(true);
    });

    it('returns false for invalid URLs', () => {
      expect(isValidUrl('not-a-url')).toBe(false);
      expect(isValidUrl('http//missing-colon.com')).toBe(false);
    });
  });

  describe('isEmpty', () => {
    it('treats nullish values as empty', () => {
      expect(isEmpty(null)).toBe(true);
      expect(isEmpty(undefined)).toBe(true);
    });

    it('handles strings, arrays, and objects', () => {
      expect(isEmpty('')).toBe(true);
      expect(isEmpty('  ')).toBe(true);
      expect(isEmpty([])).toBe(true);
      expect(isEmpty({})).toBe(true);
      expect(isEmpty('value')).toBe(false);
      expect(isEmpty(['item'])).toBe(false);
      expect(isEmpty({ key: 'value' })).toBe(false);
    });

    it('returns false for other primitive values', () => {
      expect(isEmpty(0)).toBe(false);
      expect(isEmpty(false)).toBe(false);
    });
  });

  describe('sanitizeHtml', () => {
    it('removes HTML tags from the string', () => {
      expect(sanitizeHtml('<p>Hello</p>')).toBe('Hello');
      expect(sanitizeHtml('<script>alert(1)</script>Safe &amp; Sound')).toBe(
        'Safe &amp; Sound'
      );
    });
  });

  describe('truncate', () => {
    it('returns original string when within max length', () => {
      expect(truncate('Short text', 20)).toBe('Short text');
    });

    it('truncates long strings with default suffix', () => {
      expect(truncate('This is a long string', 10)).toBe('This is...');
    });

    it('supports custom suffixes', () => {
      expect(truncate('Custom suffix example', 12, '--')).toBe('Custom suf--');
    });
  });
});
