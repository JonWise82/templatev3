import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatFileSize,
  formatNumber,
  getRelativeTime,
} from '@/utils/format';

describe('format utilities', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('formats dates and date strings consistently', () => {
    const date = new Date(Date.UTC(2024, 0, 15, 12, 30, 0));

    expect(formatDate(date)).toBe('15 Jan 2024');
    expect(formatDate('2024-01-15T12:30:00.000Z')).toBe('15 Jan 2024');
    expect(formatDateTime(date)).toBe('15 Jan 2024, 12:30');
  });

  it('formats numbers with locale-aware separators', () => {
    expect(formatNumber(1234.56)).toBe('1,234.56');
  });

  it('formats currency with the expected symbol', () => {
    expect(formatCurrency(1234.56)).toBe('£1,234.56');
    expect(formatCurrency(1234.56, 'USD', 'en-US')).toBe('$1,234.56');
  });

  it('formats file sizes with sensible units', () => {
    expect(formatFileSize(0)).toBe('0 Bytes');
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1024 * 1024)).toBe('1 MB');
  });

  it('generates relative time labels based on now', () => {
    vi.useFakeTimers();
    const now = new Date(Date.UTC(2024, 0, 15, 12, 0, 0));
    vi.setSystemTime(now);

    expect(getRelativeTime(new Date(Date.UTC(2024, 0, 15, 11, 0, 0)))).toBe(
      '1 hour ago'
    );
    expect(getRelativeTime(new Date(Date.UTC(2024, 0, 15, 12, 0, 0)))).toBe(
      'now'
    );
    expect(getRelativeTime(new Date(Date.UTC(2024, 0, 16, 12, 0, 0)))).toBe(
      'tomorrow'
    );
  });
});
