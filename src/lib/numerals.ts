/**
 * Persian digit helpers.
 *
 * `toPersianDigits` is the only reader-facing conversion and is one-way.
 * Never apply it to attributes, URLs, ISO dates, or JSON-LD values — use
 * `toLatinDigits` when those values arrive already localized.
 */

const PERSIAN_ZERO = 0x06f0;
const ARABIC_INDIC_ZERO = 0x0660;

/** Convert Arabic-Indic (U+0660–U+0669) and Persian (U+06F0–U+06F9) digits to ASCII. */
export function toLatinDigits(input: string): string {
  return input.replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= PERSIAN_ZERO ? code - PERSIAN_ZERO : code - ARABIC_INDIC_ZERO);
  });
}

/** Convert ASCII digits (and any other digit forms already folded) to Persian digits. */
export function toPersianDigits(input: string | number): string {
  return String(input).replace(/[0-9]/g, (digit) =>
    String.fromCharCode(digit.charCodeAt(0) + (PERSIAN_ZERO - 0x30)),
  );
}

/** Group and localize a number for readers using the Persian locale. */
export function formatPersianNumber(value: number): string {
  return new Intl.NumberFormat('fa-IR').format(value);
}
