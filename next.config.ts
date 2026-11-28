import type { NextConfig } from 'next';

/**
 * Subpath hosting prefix, e.g. `/culinote` for GitHub Pages project sites.
 * Empty means root hosting. Must be a single path segment chain with no trailing slash.
 */
function normalizeBasePath(value: string | undefined): string {
  if (!value) return '';
  const trimmed = value.trim();
  if (!trimmed || trimmed === '/') return '';
  const withLeadingSlash = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, '');
}

const basePath = normalizeBasePath(process.env.NEXT_PUBLIC_BASE_PATH);

const nextConfig: NextConfig = {
  // Fully static output: `out/` contains HTML, CSS, JS, and assets. No server at runtime.
  output: 'export',
  images: {
    // Images are optimized by scripts/optimize-images.ts in a later milestone.
    unoptimized: true,
  },
  trailingSlash: true,
  reactStrictMode: true,
  ...(basePath ? { basePath } : {}),
};

export default nextConfig;
