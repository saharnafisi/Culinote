import { describe, expect, it } from 'vitest';
import {
  fixArabicLetters,
  hasNonPersianArabicForms,
  normalizeForDisplay,
  normalizeForSearch,
  stripArabicMarks,
} from '../normalize';

const ARABIC_YEH_WORD = '\u0645\u064a\u200c\u0634\u0648\u062f'; // Arabic yeh + ZWNJ
const PERSIAN_YEH_WORD = '\u0645\u06cc\u200c\u0634\u0648\u062f'; // Persian yeh + ZWNJ

describe('fixArabicLetters', () => {
  it('converts Arabic yeh to Persian yeh', () => {
    expect(fixArabicLetters(ARABIC_YEH_WORD)).toBe(PERSIAN_YEH_WORD);
  });

  it('converts Arabic kaf to Persian kaf', () => {
    expect(fixArabicLetters('\u0643\u0631\u0647')).toBe('\u06a9\u0631\u0647');
  });

  it('leaves Persian text untouched', () => {
    expect(fixArabicLetters(PERSIAN_YEH_WORD)).toBe(PERSIAN_YEH_WORD);
  });
});

describe('normalizeForDisplay', () => {
  it('preserves ZWNJ', () => {
    expect(normalizeForDisplay(PERSIAN_YEH_WORD)).toContain('\u200c');
  });

  it('preserves Persian digits', () => {
    expect(normalizeForDisplay('\u06f1\u06f2\u06f3')).toBe('\u06f1\u06f2\u06f3');
  });

  it('does not remove diacritics', () => {
    const withKasra = '\u06a9\u0650\u062a\u0627\u0628';
    expect(normalizeForDisplay(withKasra)).toBe(withKasra);
  });
});

describe('normalizeForSearch', () => {
  it('removes ZWNJ so the joined and unjoined forms match', () => {
    expect(normalizeForSearch(PERSIAN_YEH_WORD)).toBe(
      normalizeForSearch('\u0645\u06cc\u0634\u0648\u062f'),
    );
  });

  it('is yeh/kaf-insensitive', () => {
    expect(normalizeForSearch(ARABIC_YEH_WORD)).toBe(normalizeForSearch(PERSIAN_YEH_WORD));
    expect(normalizeForSearch('\u0643\u0631\u0647')).toBe(normalizeForSearch('\u06a9\u0631\u0647'));
  });

  it('folds Persian and Arabic-Indic digits to ASCII', () => {
    expect(normalizeForSearch('\u06f1\u06f2\u06f3')).toBe('123');
    expect(normalizeForSearch('\u0661\u0662\u0663')).toBe('123');
  });

  it('strips diacritics and tatweel', () => {
    expect(normalizeForSearch('\u06a9\u0650\u062a\u0627\u0628')).toBe('\u06a9\u062a\u0627\u0628');
    expect(normalizeForSearch('\u06a9\u0640\u0640\u062a\u0627\u0628')).toBe(
      '\u06a9\u062a\u0627\u0628',
    );
  });

  it('collapses whitespace and trims', () => {
    expect(
      normalizeForSearch(
        '  \u0622\u0634\u067e\u0632\u06cc   \u0627\u06cc\u0631\u0627\u0646\u06cc  ',
      ),
    ).toBe('\u0622\u0634\u067e\u0632\u06cc \u0627\u06cc\u0631\u0627\u0646\u06cc');
  });

  it('lowercases Latin text', () => {
    expect(normalizeForSearch('Maillard')).toBe('maillard');
  });
});

describe('stripArabicMarks', () => {
  it('leaves letters intact', () => {
    expect(stripArabicMarks('\u06a9\u0650\u062a\u0627\u0628')).toBe('\u06a9\u062a\u0627\u0628');
  });
});

describe('hasNonPersianArabicForms', () => {
  it('detects Arabic yeh and kaf', () => {
    expect(hasNonPersianArabicForms(ARABIC_YEH_WORD)).toBe(true);
    expect(hasNonPersianArabicForms('\u0643\u0631\u0647')).toBe(true);
  });

  it('accepts clean Persian text', () => {
    expect(hasNonPersianArabicForms(PERSIAN_YEH_WORD)).toBe(false);
  });
});
