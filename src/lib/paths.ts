/**
 * Public asset URLs.
 *
 * `next/link` and `next/image` apply `basePath` themselves; plain `<img>` tags
 * do not, so any component rendering an authored `/images/...` path must pass
 * it through `assetPath`.
 */
const basePath = (process.env['NEXT_PUBLIC_BASE_PATH'] ?? '').replace(/\/+$/, '');

export function assetPath(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${basePath}${normalized}`;
}