import { toLatinDigits } from './numerals';

/**
 * Persian text normalization.
 *
 * Two behaviours, never mixed:
 * - `normalizeForDisplay` fixes Arabic yeh/kaf only and preserves ZWNJ and every
 *   other character. Use it when persisting or rendering authored text.
 * - `normalizeForSearch` additionally collapses ZWNJ, strips diacritics and
 *   tatweel, and folds digits to ASCII. Use it on both the index and the query.
 */

/** Arabic yeh (U+064A) and alef maqsura (U+0649) → Persian yeh (U+06CC). */
const ARABIC_YEH = /[\u064a\u0649]/g;
/** Arabic kaf (U+0643) → Persian kaf (U+06A9). */
const ARABIC_KAF = /\u0643/g;
/** Any non-Persian Arabic yeh/kaf forms. */
const NON_PERSIAN_ARABIC_FORMS = /[\u064a\u0649\u0643]/;
/** Arabic diacritics, tanween, superscript alef, and Quranic marks. */
const ARABIC_DIACRITICS = /[\u064b-\u065f\u0670]/g;
/** Tatweel / kashida. */
const TATWEEL = /\u0640/g;
/** Zero-width non-joiner. */
const ZWNJ = /\u200c/g;
const WHITESPACE = /\s+/g;

const PERSIAN_YEH = '\u06cc';
const PERSIAN_KAF = '\u06a9';

/** Fix Arabic yeh/kaf to their Persian forms without touching anything else. */
export function fixArabicLetters(input: string): string {
  return input.replace(ARABIC_YEH, PERSIAN_YEH).replace(ARABIC_KAF, PERSIAN_KAF);
}

/** Whether the text contains Arabic yeh/kaf forms that must not ship as content. */
export function hasNonPersianArabicForms(input: string): boolean {
  return NON_PERSIAN_ARABIC_FORMS.test(input);
}

/** Remove diacritics and tatweel. */
export function stripArabicMarks(input: string): string {
  return input.replace(ARABIC_DIACRITICS, '').replace(TATWEEL, '');
}

/**
 * Display normalization: correct Arabic letter forms, preserve ZWNJ and all
 * other characters so the authored text is never altered for readers.
 */
export function normalizeForDisplay(input: string): string {
  return fixArabicLetters(input);
}

/**
 * Search normalization: display fixes plus ZWNJ removal, diacritic/tatweel
 * stripping, digit folding, lowercasing, and whitespace collapsing.
 */
export function normalizeForSearch(input: string): string {
  const folded = toLatinDigits(fixArabicLetters(input)).replace(ZWNJ, '');
  return stripArabicMarks(folded).toLowerCase().replace(WHITESPACE, ' ').trim();
}
