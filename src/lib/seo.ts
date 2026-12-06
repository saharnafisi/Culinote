import type { Metadata } from 'next';
import { absoluteAssetUrl, absoluteUrl } from './site';
import { strings } from './strings';

/**
 * Metadata factory for every route type (`docs/07-quality-seo-a11y.md` §1–2).
 *
 * Titles are composed here, not in route files, so the documented patterns stay
 * in one place. Every route gets a unique description and an absolute canonical
 * URL; Open Graph always declares `fa_IR`, and the OG image is a static asset
 * because satori cannot shape Persian script (D-09).
 */

export const OG_IMAGE = {
  url: absoluteAssetUrl('/images/og/default.jpg'),
  width: 1200,
  height: 630,
  alt: strings.seo.ogImageAlt,
} as const;

export const HOME_TITLE = strings.seo.homeTitle;
export const SEARCH_TITLE = strings.seo.searchTitle;

/** `<title> — کولینوت` */
export function siteTitle(title: string): string {
  return `${title} — ${strings.site.name}`;
}

/** `<title> — دستور کولینوت` */
export function recipeTitle(title: string): string {
  return `${title} — ${strings.seo.recipeSuffix}`;
}

/** `<term> چیست؟ — واژه‌نامه کولینوت` */
export function glossaryTermTitle(term: string): string {
  return `${term} ${strings.glossary.termTitleSuffix} — ${strings.seo.glossarySuffix}`;
}

export type RouteMetadataOptions = {
  /** Fully composed title, using one of the helpers above. */
  readonly title: string;
  readonly description: string;
  /** Site-relative path such as `/science/maillard-reaction`. */
  readonly path: string;
  readonly type?: 'website' | 'article';
  readonly publishedTime?: string;
  readonly modifiedTime?: string;
  readonly tags?: readonly string[];
};

export function createMetadata(options: RouteMetadataOptions): Metadata {
  const url = absoluteUrl(options.path);
  const shared = {
    title: options.title,
    description: options.description,
    url,
    siteName: strings.site.name,
    locale: 'fa_IR',
    images: [OG_IMAGE],
  };

  const openGraph: NonNullable<Metadata['openGraph']> =
    options.type === 'article'
      ? {
          type: 'article',
          ...shared,
          ...(options.publishedTime ? { publishedTime: options.publishedTime } : {}),
          ...(options.modifiedTime ? { modifiedTime: options.modifiedTime } : {}),
          ...(options.tags && options.tags.length > 0 ? { tags: [...options.tags] } : {}),
        }
      : { type: 'website', ...shared };

  return {
    title: { absolute: options.title },
    description: options.description,
    alternates: { canonical: url },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title: options.title,
      description: options.description,
      images: [OG_IMAGE.url],
    },
  };
}
