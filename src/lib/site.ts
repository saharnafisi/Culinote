/**
 * Canonical origin and subpath handling.
 *
 * `next/link` and `next/image` apply `basePath` themselves, but metadata,
 * sitemap, robots, the feed, and the search index all need absolute URLs, so
 * they must prefix the same base path by hand. This module is the single
 * source for that prefix (`docs/02-architecture.md` §7).
 */

const DEFAULT_SITE_URL = 'http://localhost:3000';

function normalizeBasePath(value: string | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, '');
}

/** Absolute origin, without a trailing slash. */
export const siteOrigin = (process.env['NEXT_PUBLIC_SITE_URL'] ?? DEFAULT_SITE_URL).replace(
  /\/+$/,
  '',
);

/** Subpath prefix such as `/culinote`, or an empty string for root hosting. */
export const basePath = normalizeBasePath(process.env['NEXT_PUBLIC_BASE_PATH']);

/** Add the base path to an in-site path without changing its trailing slash. */
export function sitePath(pathname = '/'): string {
  const withLeadingSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${basePath}${withLeadingSlash}` || '/';
}

function withTrailingSlash(pathname: string): string {
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

/** In-site path (no base path) with the export's trailing slash, e.g. `/about/`. */
export function localPagePath(pathname = '/'): string {
  const withLeadingSlash = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return withTrailingSlash(withLeadingSlash);
}

/** In-site page path with the base path and the export's trailing slash. */
export function pagePath(pathname = '/'): string {
  return `${basePath}${localPagePath(pathname)}`;
}

/** Absolute URL for a page. Static export uses `trailingSlash`, so pages end in `/`. */
export function absoluteUrl(pathname = '/'): string {
  return `${siteOrigin}${pagePath(pathname)}`;
}

/** Absolute URL for a file (OG image, sitemap, feed, search index) — no trailing slash. */
export function absoluteAssetUrl(pathname: string): string {
  return `${siteOrigin}${sitePath(pathname)}`;
}
