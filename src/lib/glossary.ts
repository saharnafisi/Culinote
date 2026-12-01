import { getContent, type GlossaryRecord } from './content';

/**
 * Glossary index helpers.
 *
 * Grouping uses `Intl.Collator('fa')`, not code-point order, so «آ»، «ا»، «ب»
 * sort the way a Persian reader expects. `docs/08-roadmap.md` M1-16.
 */

export type GlossaryGroup = {
  readonly letter: string;
  readonly terms: readonly GlossaryRecord[];
};

const collator = new Intl.Collator('fa');

export function glossaryLetter(term: GlossaryRecord): string {
  if (term.letter) return term.letter;
  const first = Array.from(term.term.trim())[0];
  return first ?? '#';
}

export function groupGlossaryTerms(terms: readonly GlossaryRecord[]): GlossaryGroup[] {
  const buckets = new Map<string, GlossaryRecord[]>();
  for (const term of terms) {
    const letter = glossaryLetter(term);
    const bucket = buckets.get(letter) ?? [];
    bucket.push(term);
    buckets.set(letter, bucket);
  }

  return [...buckets.entries()]
    .sort(([a], [b]) => collator.compare(a, b))
    .map(([letter, bucket]) => ({
      letter,
      terms: [...bucket].sort((a, b) => collator.compare(a.term, b.term)),
    }));
}

export function getGlossaryGroups(): GlossaryGroup[] {
  return groupGlossaryTerms(getContent().glossary);
}