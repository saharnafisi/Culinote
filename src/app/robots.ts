import type { MetadataRoute } from 'next';
import { absoluteAssetUrl, sitePath, siteOrigin } from '@/lib/site';

export const dynamic = 'force-static';

/** Allow public content; keep the CMS out of crawlers; point at the sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [sitePath('/admin/')],
    },
    sitemap: absoluteAssetUrl('/sitemap.xml'),
    host: siteOrigin,
  };
}