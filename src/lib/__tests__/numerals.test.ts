import { describe, expect, it } from 'vitest';
import { formatPersianNumber, toLatinDigits, toPersianDigits } from '../numerals';

describe('toPersianDigits', () => {
  it('converts ASCII digits', () => {
    expect(toPersianDigits('1403')).toBe('\u06f1\u06f4\u06f0\u06f3');
  });

  it('accepts numbers', () => {
    expect(toPersianDigits(180)).toBe('\u06f1\u06f8\u06f0');
  });

  it('leaves non-digits alone', () => {
    expect(toPersianDigits('دمای ۱۰۰')).toBe('دمای \u06f1\u06f0\u06f0');
  });
});

describe('toLatinDigits', () => {
  it('converts Persian digits', () => {
    expect(toLatinDigits('\u06f1\u06f4\u06f0\u06f3')).toBe('1403');
  });

  it('converts Arabic-Indic digits', () => {
    expect(toLatinDigits('\u0661\u0662\u0663')).toBe('123');
  });

  it('round-trips with toPersianDigits', () => {
    expect(toLatinDigits(toPersianDigits('2.5'))).toBe('2.5');
  });
});

describe('formatPersianNumber', () => {
  it('never emits ASCII digits', () => {
    expect(formatPersianNumber(1234)).not.toMatch(/[0-9]/);
  });

  it('starts with converted digits', () => {
    expect(formatPersianNumber(1234).startsWith('\u06f1')).toBe(true);
  });
});
