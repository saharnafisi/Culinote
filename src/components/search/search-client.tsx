'use client';

import Link from 'next/link';
import { useEffect, useId, useMemo, useState, useSyncExternalStore } from 'react';
import type { SearchResult } from 'minisearch';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchIcon } from '@/components/ui/icons';
import { formatPersianNumber } from '@/lib/numerals';
import { pillarNav } from '@/lib/navigation';
import { assetPath } from '@/lib/paths';
import {
  SEARCH_INDEX_PATH,
  SEARCH_INDEX_VERSION,
  createSearchIndex,
  querySearchIndex,
  type SearchDocument,
  type SearchIndexData,
} from '@/lib/search';
import { getSection, isSectionId } from '@/lib/sections';
import { strings } from '@/lib/strings';

type LoadStatus = 'loading' | 'ready' | 'error';

type ResultItem = {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly section: string;
  readonly url: string;
};

/**
 * `?q=` is treated as external state rather than copied into React state.
 * `useSyncExternalStore` gives the server an empty snapshot and the client the
 * real URL, so hydration stays clean and every keystroke can update the URL
 * without an effect or a second source of truth.
 */
const URL_CHANGE_EVENT = 'culinote:search-url';

function subscribeToUrl(callback: () => void): () => void {
  window.addEventListener('popstate', callback);
  window.addEventListener(URL_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(URL_CHANGE_EVENT, callback);
  };
}

function getUrlSnapshot(): string {
  return typeof window === 'undefined' ? '' : window.location.search;
}

function getServerUrlSnapshot(): string {
  return '';
}

function writeQueryToUrl(query: string): void {
  const url = new URL(window.location.href);
  if (query.trim()) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  window.history.replaceState(null, '', url);
  window.dispatchEvent(new Event(URL_CHANGE_EVENT));
}

function sectionLabel(section: string): string {
  if (isSectionId(section)) return getSection(section).label;
  if (section === 'recipes') return strings.nav.recipes;
  if (section === 'glossary') return strings.nav.glossary;
  return strings.search.pageSection;
}

function toResultItems(rows: readonly SearchResult[]): ResultItem[] {
  return rows.map((row) => ({
    id: String(row.id),
    title: String(row.title),
    summary: String(row.summary),
    section: String(row.section),
    url: String(row.url),
  }));
}

function BrowseLinks() {
  return (
    <div className="search-browse">
      <p className="search-browse-title">{strings.search.browseHeading}</p>
      <ul className="search-browse-list">
        {pillarNav.map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="search-browse-link">
              {item.label}
            </Link>
          </li>
        ))}
        <li>
          <Link href="/glossary" className="search-browse-link">
            {strings.nav.glossary}
          </Link>
        </li>
      </ul>
    </div>
  );
}

/**
 * `/search` client (M1-21).
 *
 * The index is fetched only on this route, then MiniSearch is built in memory.
 * The query goes through the same `normalizeForSearch` used by the builder, so
 * ZWNJ, yeh/kaf, and digit variants match.
 */
export function SearchClient() {
  const inputId = useId();
  const search = useSyncExternalStore(subscribeToUrl, getUrlSnapshot, getServerUrlSnapshot);
  const query = useMemo(() => new URLSearchParams(search).get('q') ?? '', [search]);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [records, setRecords] = useState<readonly SearchDocument[]>([]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch(assetPath(SEARCH_INDEX_PATH), { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`search index responded ${response.status}`);
        return response.json() as Promise<SearchIndexData>;
      })
      .then((data) => {
        if (!data || data.version !== SEARCH_INDEX_VERSION || !Array.isArray(data.records)) {
          throw new Error('search index has an unsupported shape');
        }
        setRecords(data.records);
        setStatus('ready');
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setStatus('error');
      });

    return () => controller.abort();
  }, [attempt]);

  const index = useMemo(
    () => (status === 'ready' ? createSearchIndex(records) : null),
    [records, status],
  );
  const results = useMemo(
    () => (index && query.trim() ? toResultItems(querySearchIndex(index, query)) : []),
    [index, query],
  );
  const hasQuery = query.trim().length > 0;

  return (
    <div className="search">
      <form
        role="search"
        className="search-form"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <label htmlFor={inputId} className="sr-only">
          {strings.search.inputLabel}
        </label>
        <div className="search-field">
          <SearchIcon className="search-field-icon size-5" />
          <input
            id={inputId}
            type="search"
            value={query}
            onChange={(event) => writeQueryToUrl(event.target.value)}
            placeholder={strings.search.placeholder}
            className="search-input"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="submit" className="button-primary">
            {strings.search.submit}
          </button>
        </div>
      </form>

      <div className="search-results" aria-live="polite" aria-busy={status === 'loading'}>
        {status === 'loading' ? (
          <p className="search-status">{strings.search.loading}</p>
        ) : null}

        {status === 'error' ? (
          <EmptyState message={strings.search.loadError}>
            <button
              type="button"
              className="button-primary mt-4"
              onClick={() => {
                setStatus('loading');
                setAttempt((current) => current + 1);
              }}
            >
              {strings.search.retry}
            </button>
            <BrowseLinks />
          </EmptyState>
        ) : null}

        {status === 'ready' && !hasQuery ? (
          <EmptyState message={strings.search.prompt}>
            <p className="search-prompt-title">{strings.search.promptTitle}</p>
            <BrowseLinks />
          </EmptyState>
        ) : null}

        {status === 'ready' && hasQuery && results.length === 0 ? (
          <EmptyState message={strings.search.noResults}>
            <p className="search-status">{strings.search.noResultsHint}</p>
            <BrowseLinks />
          </EmptyState>
        ) : null}

        {status === 'ready' && hasQuery && results.length > 0 ? (
          <section aria-label={strings.search.resultsLabel}>
            <p className="search-count" role="status">
              {formatPersianNumber(results.length)} {strings.search.resultsUnit}
            </p>
            <ul className="search-result-list">
              {results.map((result) => (
                <li key={result.id}>
                  <article className="card">
                    <Link href={result.url} className="card-link">
                      <p className="search-result-section">{sectionLabel(result.section)}</p>
                      <h2 className="card-title">{result.title}</h2>
                      <p className="card-summary">{result.summary}</p>
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}