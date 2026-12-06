import { describe, expect, it } from 'vitest';
import { getContent } from '../content';
import {
  articleJsonLd,
  breadcrumbJsonLd,
  definedTermJsonLd,
  homeBreadcrumb,
  recipeJsonLd,
  websiteJsonLd,
} from '../json-ld';
import { absoluteUrl } from '../site';

const content = getContent();
const article = content.articles[0]!;
const recipe = content.recipes[0]!;
const term = content.glossary[0]!;

function containsKey(value: unknown, key: string): boolean {
  if (Array.isArray(value)) return value.some((entry) => containsKey(entry, key));
  if (value && typeof value === 'object') {
    return Object.entries(value).some(
      ([entryKey, entryValue]) => entryKey === key || containsKey(entryValue, key),
    );
  }
  return false;
}

describe('websiteJsonLd', () => {
  it('declares the site language and an absolute search action', () => {
    const data = websiteJsonLd();
    const action = data.potentialAction as {
      target: { urlTemplate: string };
    };

    expect(data.inLanguage).toBe('fa');
    expect(data.url).toBe(absoluteUrl('/'));
    expect(action.target.urlTemplate).toBe(`${absoluteUrl('/search')}?q={search_term_string}`);
  });
});

describe('articleJsonLd', () => {
  it('builds Article data from front matter with absolute URLs', () => {
    const data = articleJsonLd(article);

    expect(data['@type']).toBe('Article');
    expect(data.inLanguage).toBe('fa');
    expect(data.datePublished).toBe(article.publishedAt);
    expect(data.url).toBe(absoluteUrl(article.href));
    expect(data.mainEntityOfPage).toEqual({
      '@type': 'WebPage',
      '@id': absoluteUrl(article.href),
    });
  });
});

describe('recipeJsonLd', () => {
  it('uses ISO durations and the documented recipe fields', () => {
    const data = recipeJsonLd(recipe);

    expect(data['@type']).toBe('Recipe');
    expect(data.prepTime).toMatch(/^PT\d+M$/);
    expect(data.cookTime).toMatch(/^PT\d+M$/);
    expect(data.recipeIngredient).toBeInstanceOf(Array);
    expect((data.recipeIngredient as unknown[]).length).toBeGreaterThan(0);
    expect((data.recipeInstructions as { '@type': string }[])[0]?.['@type']).toBe('HowToStep');
  });

  it('converts Persian digits in numeric fields to Latin digits', () => {
    const data = recipeJsonLd(recipe);
    const numeric = [data.recipeYield, data.prepTime, data.cookTime, data.totalTime].join(' ');

    expect(numeric).not.toMatch(/[۰-۹٠-٩]/);
  });

  it('never emits aggregateRating or review', () => {
    const data = recipeJsonLd(recipe);

    expect(containsKey(data, 'aggregateRating')).toBe(false);
    expect(containsKey(data, 'review')).toBe(false);
  });
});

describe('definedTermJsonLd', () => {
  it('wraps the term in a DefinedTermSet', () => {
    const data = definedTermJsonLd(term);
    const graph = data['@graph'] as {
      '@type': string;
      name?: string;
      url?: string;
      inDefinedTermSet?: { '@id': string };
    }[];
    const set = graph.find((entry) => entry['@type'] === 'DefinedTermSet');
    const definedTerm = graph.find((entry) => entry['@type'] === 'DefinedTerm');

    expect(set?.url).toBe(absoluteUrl('/glossary'));
    expect(definedTerm?.name).toBe(term.term);
    expect(definedTerm?.inDefinedTermSet).toEqual({ '@id': `${absoluteUrl('/glossary')}#defined-term-set` });
  });
});

describe('breadcrumbJsonLd', () => {
  it('numbers entries from one and uses absolute item URLs', () => {
    const data = breadcrumbJsonLd([
      homeBreadcrumb,
      { name: article.title, href: article.href },
    ]);
    const items = data.itemListElement as { position: number; item: string }[];

    expect(items.map((item) => item.position)).toEqual([1, 2]);
    expect(items[1]?.item).toBe(absoluteUrl(article.href));
  });
});
