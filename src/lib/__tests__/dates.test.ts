import { describe, expect, it } from 'vitest';
import {
  formatJalaliDate,
  formatJalaliNumericDate,
  formatJalaliYear,
  getJalaliYear,
  toIsoDateString,
} from '../dates';

describe('getJalaliYear', () => {
  it('uses the Persian calendar for Nowruz 1403', () => {
    expect(getJalaliYear('2024-03-20')).toBe(1403);
  });

  it('keeps the previous year one day earlier', () => {
    expect(getJalaliYear('2024-03-19')).toBe(1402);
  });

  it('accepts a Date', () => {
    expect(getJalaliYear(new Date('2024-03-20T12:00:00Z'))).toBe(1403);
  });
});

describe('Jalali display helpers', () => {
  it('formats a long date with Persian digits', () => {
    const formatted = formatJalaliDate('2024-03-20');
    expect(formatted).toContain('\u06f1\u06f4\u06f0\u06f3');
    expect(formatted).toContain('\u0641\u0631\u0648\u0631\u062f\u06cc\u0646');
  });

  it('formats a numeric date in the Persian calendar', () => {
    expect(formatJalaliNumericDate('2024-03-20')).toContain('\u06f1\u06f4\u06f0\u06f3');
  });

  it('formats the year with Persian digits', () => {
    expect(formatJalaliYear('2024-03-20')).toBe('\u06f1\u06f4\u06f0\u06f3');
  });
});

describe('toIsoDateString', () => {
  it('returns a Gregorian ISO date for structured data', () => {
    expect(toIsoDateString('2024-03-20')).toBe('2024-03-20');
  });

  it('is never localized', () => {
    expect(toIsoDateString(new Date('2024-03-20T23:30:00Z'))).toBe('2024-03-20');
  });
});
