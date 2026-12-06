import type { MetadataRoute } from 'next';
import { getContent } from '@/lib/content';
import { sections } from '@/lib/sections';
import { absoluteUrl } from '@/lib/site';

export const dynamic = 'force-static';

function newest(dates: readonly (string | undefined)[]): string | undefined {
  return dates
    .filter((date): date is string => Boolean(date))
    .sort((a, b) => b.localeCompare(a))[0];
}

function recordDate(record: { readonly publishedAt: string; readonly updatedAt?: string }): string {
  return record.updatedAt ?? record.publishedAt;
}

/**
 * Every published route, with `lastModified` from content dates. Drafts never
 * reach the loader, `/search` is intentionally excluded, and `/admin/` is not
 * a Next.js route (`docs/07-quality-seo-a11y.md` §4).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const content = getContent();
  const articleDates = content.articles.map(recordDate);
  const recipeDates = content.recipes.map(recordDate);
  const libraryDate = newest([...articleDates, ...recipeDates]);

  const entries: MetadataRoute.Sitemap = [
    { url: absoluteUrl('/'), ...(libraryDate ? { lastModified: libraryDate } : {}) },
  ];

  for (const section of sections) {
    const dates = content.getArticlesBySection(section.id).map(recordDate);
    const lastModified = newest(dates);
    entries.push({
      url: absoluteUrl(section.route),
      ...(lastModified ? { lastModified } : {}),
    });
  }

  for (const article of content.articles) {
    entries.push({ url: absoluteUrl(article.href), lastModified: recordDate(article) });
  }

  const newestRecipe = newest(recipeDates);
  entries.push({
    url: absoluteUrl('/recipes'),
    ...(newestRecipe ? { lastModified: newestRecipe } : {}),
  });
  for (const recipe of content.recipes) {
    entries.push({ url: absoluteUrl(recipe.href), lastModified: recordDate(recipe) });
  }

  entries.push({
    url: absoluteUrl('/glossary'),
    ...(libraryDate ? { lastModified: libraryDate } : {}),
  });
  for (const term of content.glossary) {
    entries.push({ url: absoluteUrl(term.href) });
  }

  for (const page of content.pages) {
    entries.push({ url: absoluteUrl(page.href) });
  }

  return entries;
}