import { describe, expect, it } from 'vitest';
import {
  SEARCH_INDEX_VERSION,
  createSearchIndex,
  querySearchIndex,
  tokenizeSearchText,
  type SearchDocument,
} from '../search';

const MAILLARD = '\u0648\u0627\u06a9\u0646\u0634 \u0645\u06cc\u0644\u0627\u0631\u062f';
const MAILLARD_ARABIC_YEH = '\u0648\u0627\u06a9\u0646\u0634 \u0645\u064a\u0644\u0627\u0631\u062f';
const ZWNJ_WORD = '\u0645\u06cc\u200c\u0634\u0648\u062f';
const JOINED_WORD = '\u0645\u06cc\u0634\u0648\u062f';

const records: SearchDocument[] = [
  {
    id: 'science/maillard-reaction',
    title: MAILLARD,
    summary: 'قهوه‌ای شدن غذا در دمای بالا',
    section: 'science',
    tags: ['حرارت'],
    level: 'beginner',
    url: '/science/maillard-reaction/',
    body: 'واکنش میلارد در دمای ۱۵۰ درجه آغاز می‌شود و به پروتئین نیاز دارد.',
  },
  {
    id: 'techniques/roux',
    title: 'رو',
    summary: 'آرد و کره برای غلیظ کردن سس',
    section: 'techniques',
    tags: ['سس‌ها'],
    level: 'beginner',
    url: '/techniques/roux/',
    body: 'رو از پخت آرد و کره ساخته می‌شود.',
  },
];

describe('tokenizeSearchText', () => {
  it('splits Persian text on punctuation and keeps digits', () => {
    expect(tokenizeSearchText('واکنش میلارد، ۱۵۰ درجه!')).toEqual(['واکنش', 'میلارد', '150', 'درجه']);
  });

  it('normalizes Arabic yeh and ZWNJ before tokenizing', () => {
    expect(tokenizeSearchText(MAILLARD_ARABIC_YEH)).toEqual(tokenizeSearchText(MAILLARD));
    expect(tokenizeSearchText(ZWNJ_WORD)).toEqual([JOINED_WORD]);
  });
});

describe('createSearchIndex / querySearchIndex', () => {
  const index = createSearchIndex(records);

  it('marks the payload version', () => {
    expect(SEARCH_INDEX_VERSION).toBe(1);
  });

  it('finds a Persian title with and without ZWNJ', () => {
    expect(querySearchIndex(index, MAILLARD)[0]?.id).toBe('science/maillard-reaction');
    expect(querySearchIndex(index, ZWNJ_WORD).map((result) => result.id)).toContain(
      'science/maillard-reaction',
    );
    expect(querySearchIndex(index, JOINED_WORD).map((result) => result.id)).toContain(
      'science/maillard-reaction',
    );
  });

  it('finds the same document with Arabic yeh', () => {
    expect(querySearchIndex(index, MAILLARD_ARABIC_YEH)[0]?.id).toBe(
      'science/maillard-reaction',
    );
  });

  it('matches Persian and Latin digits in the body', () => {
    expect(querySearchIndex(index, '۱۵۰')[0]?.id).toBe('science/maillard-reaction');
    expect(querySearchIndex(index, '150')[0]?.id).toBe('science/maillard-reaction');
  });

  it('matches a Latin term case-insensitively', () => {
    const latinRecord: SearchDocument = {
      ...records[0]!,
      body: 'Maillard reaction starts around 150 C.',
    };
    const latinIndex = createSearchIndex([latinRecord]);
    expect(querySearchIndex(latinIndex, 'MAILLARD')[0]?.id).toBe('science/maillard-reaction');
  });

  it('returns no results for an unrelated query', () => {
    expect(querySearchIndex(index, 'شکلات')).toHaveLength(0);
  });

  it('returns no results for an empty query', () => {
    expect(querySearchIndex(index, '   ')).toHaveLength(0);
  });
});
