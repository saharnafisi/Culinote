import MiniSearch, { type Options, type SearchOptions, type SearchResult } from 'minisearch';
import { normalizeForSearch } from './normalize';

/**
 * Shared search contract (`docs/02-architecture.md` §6).
 *
 * `scripts/build-search-index.ts` writes documents in this shape and the
 * `/search` client builds the same MiniSearch index from them. Both sides use
 * `normalizeForSearch`, so a query with or without ZWNJ, and with Persian or
 * Latin digits, tokenizes the same way.
 */

export const SEARCH_INDEX_VERSION = 1;
export const SEARCH_INDEX_PATH = '/search-index.json';

export type SearchDocument = {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  /** Section id, or `recipes`, `glossary`, or `pages`. */
  readonly section: string;
  readonly tags: readonly string[];
  readonly level?: string;
  readonly url: string;
  /** Plain text with `normalizeForSearch` already applied at build time. */
  readonly body: string;
};

export type SearchIndexData = {
  readonly version: number;
  readonly records: readonly SearchDocument[];
};

/** Split normalized Persian/Latin text into letter/number tokens. */
export function tokenizeSearchText(text: string): string[] {
  return normalizeForSearch(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 0);
}

function processSearchTerm(term: string): string {
  return normalizeForSearch(term);
}

const searchOptions: SearchOptions = {
  boost: { title: 4, summary: 2, tags: 2 },
  prefix: true,
  fuzzy: 0.2,
};

const indexOptions: Options<SearchDocument> = {
  fields: ['title', 'summary', 'tags', 'body'],
  storeFields: ['title', 'summary', 'section', 'tags', 'level', 'url'],
  tokenize: tokenizeSearchText,
  processTerm: processSearchTerm,
  searchOptions,
};

export function createSearchIndex(records: readonly SearchDocument[]): MiniSearch<SearchDocument> {
  const index = new MiniSearch<SearchDocument>(indexOptions);
  index.addAll(records);
  return index;
}

export function querySearchIndex(
  index: MiniSearch<SearchDocument>,
  query: string,
): SearchResult[] {
  const normalized = normalizeForSearch(query);
  if (!normalized) return [];
  return index.search(normalized, searchOptions);
}