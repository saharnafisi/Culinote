import { getContent } from '@/lib/content';
import { absoluteAssetUrl, absoluteUrl } from '@/lib/site';
import { strings } from '@/lib/strings';

export const dynamic = 'force-static';

const MAX_ITEMS = 30;

type FeedItem = {
  readonly title: string;
  readonly href: string;
  readonly summary: string;
  readonly date: string;
  readonly tags: readonly string[];
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function rssDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00.000Z`).toUTCString();
}

/**
 * RSS 2.0 feed of articles and recipes, newest first, 30 items.
 * Dates come from front matter so the output is deterministic
 * (`docs/07-quality-seo-a11y.md` §4).
 */
export function GET(): Response {
  const content = getContent();
  const items: FeedItem[] = [
    ...content.articles.map((article) => ({
      title: article.title,
      href: article.href,
      summary: article.seo?.description ?? article.summary,
      date: article.updatedAt ?? article.publishedAt,
      tags: article.tags,
    })),
    ...content.recipes.map((recipe) => ({
      title: recipe.title,
      href: recipe.href,
      summary: recipe.seo?.description ?? recipe.summary,
      date: recipe.updatedAt ?? recipe.publishedAt,
      tags: recipe.tags,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, MAX_ITEMS);

  const lastBuildDate = items[0] ? rssDate(items[0].date) : undefined;
  const feedUrl = absoluteAssetUrl('/feed.xml');

  const itemXml = items
    .map((item) => {
      const url = absoluteUrl(item.href);
      const categories = item.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n');
      return [
        '    <item>',
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${rssDate(item.date)}</pubDate>`,
        `      <description>${escapeXml(item.summary)}</description>`,
        ...(categories ? [categories] : []),
        '    </item>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(strings.site.name)}</title>`,
    `    <link>${escapeXml(absoluteUrl('/'))}</link>`,
    `    <description>${escapeXml(strings.site.description)}</description>`,
    '    <language>fa</language>',
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
    ...(lastBuildDate ? [`    <lastBuildDate>${lastBuildDate}</lastBuildDate>`] : []),
    itemXml,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}