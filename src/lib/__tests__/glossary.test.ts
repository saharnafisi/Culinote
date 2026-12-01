import { describe, expect, it } from 'vitest';
import type { GlossaryRecord } from '../content';
import { glossaryLetter, groupGlossaryTerms } from '../glossary';

function term(name: string, letter?: string): GlossaryRecord {
  return { term: name, letter } as unknown as GlossaryRecord;
}

describe('glossary grouping', () => {
  it('uses the first letter, or the explicit override', () => {
    expect(glossaryLetter(term('میلارد'))).toBe('م');
    expect(glossaryLetter(term('واکنش میلارد', 'و'))).toBe('و');
  });

  it('sorts groups by Persian alphabetical order, not code points', () => {
    const groups = groupGlossaryTerms([
      term('میلارد'),
      term('امولسیون'),
      term('کاراملیزاسیون'),
    ]);
    expect(groups.map((group) => group.letter)).toEqual(['ا', 'ک', 'م']);
  });

  it('sorts terms inside a group with the Persian collator', () => {
    const groups = groupGlossaryTerms([term('میلارد'), term('امولسیون')]);
    expect(groups[0]?.terms[0]?.term).toBe('امولسیون');
  });
});