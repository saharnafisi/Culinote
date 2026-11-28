import { toPersianDigits } from './numerals';

/**
 * Jalali (Persian) calendar helpers built on `Intl`.
 *
 * Display helpers return Persian-digit Jalali strings. `toIsoDateString`
 * returns a Gregorian ISO date for structured data and is never localized.
 */

export type DateInput = Date | string | number;

const JALALI_LOCALE = 'fa-IR-u-ca-persian';
const LATIN_JALALI_LOCALE = 'en-US-u-ca-persian';

function toDate(value: DateInput): Date {
  return value instanceof Date ? value : new Date(value);
}

function jalaliFormatter(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(JALALI_LOCALE, { timeZone: 'UTC', ...options });
}

/** Long Jalali date, e.g. «۱ فروردین ۱۴۰۳». */
export function formatJalaliDate(value: DateInput): string {
  return jalaliFormatter({ year: 'numeric', month: 'long', day: 'numeric' }).format(toDate(value));
}

/** Numeric Jalali date, e.g. «۱۴۰۳/۰۱/۰۱». */
export function formatJalaliNumericDate(value: DateInput): string {
  return jalaliFormatter({ year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    toDate(value),
  );
}

/** Jalali year as a number, e.g. 1403. */
export function getJalaliYear(value: DateInput): number {
  const parts = new Intl.DateTimeFormat(LATIN_JALALI_LOCALE, {
    year: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(toDate(value));
  const year = parts.find((part) => part.type === 'year')?.value;
  if (year === undefined) {
    throw new Error(`Could not derive a Jalali year for ${String(value)}`);
  }
  return Number(year);
}

/** Jalali year with Persian digits, e.g. «۱۴۰۳». */
export function formatJalaliYear(value: DateInput): string {
  return toPersianDigits(getJalaliYear(value));
}

/** Gregorian ISO date (YYYY-MM-DD) for structured data. */
export function toIsoDateString(value: DateInput): string {
  return toDate(value).toISOString().slice(0, 10);
}
