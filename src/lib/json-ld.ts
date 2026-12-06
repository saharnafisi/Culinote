import type { ArticleRecord, GlossaryRecord, RecipeRecord } from './content';
import { toLatinDigits } from './numerals';
import { absoluteAssetUrl, absoluteUrl } from './site';
import { strings } from './strings';
import type { IngredientGroup } from './schemas';

/**
 * JSON-LD builders (`docs/07-quality-seo-a11y.md` §3).
 *
 * Data comes from validated front matter only. Numeric fields are converted to
 * Latin digits here; the visual layer keeps Persian digits. No `aggregateRating`
 * or `review` is ever emitted because the site has no reviews.
 */

export type JsonLdData = Record<string, unknown>;

const ORGANIZATION = {
  '@type': 'Organization',
  name: strings.site.name,
  url: absoluteUrl('/'),
} as const;

export function websiteJsonLd(): JsonLdData {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: strings.site.name,
    description: strings.site.description,
    url: absoluteUrl('/'),
    inLanguage: 'fa',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${absoluteUrl('/search')}?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function articleJsonLd(article: ArticleRecord): JsonLdData {
  const url = absoluteUrl(article.href);

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.seo?.description ?? article.summary,
    inLanguage: 'fa',
    datePublished: article.publishedAt,
    ...(article.updatedAt ? { dateModified: article.updatedAt } : {}),
    author: ORGANIZATION,
    publisher: ORGANIZATION,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    ...(article.cover ? { image: absoluteAssetUrl(article.cover) } : {}),
    ...(article.tags.length > 0 ? { keywords: article.tags.join(', ') } : {}),
  };
}

function isoDuration(minutes: number): string {
  return `PT${toLatinDigits(String(minutes))}M`;
}

function ingredientLine(item: IngredientGroup['items'][number]): string {
  const quantity = item.quantity === null ? '' : toLatinDigits(String(item.quantity));
  return [quantity, item.unit, item.name, item.note].filter(Boolean).join(' ');
}

export function recipeJsonLd(recipe: RecipeRecord): JsonLdData {
  const url = absoluteUrl(recipe.href);

  return {
    '@context': 'https://schema.org',
    '@type': 'Recipe',
    name: recipe.title,
    description: recipe.seo?.description ?? recipe.summary,
    inLanguage: 'fa',
    datePublished: recipe.publishedAt,
    ...(recipe.updatedAt ? { dateModified: recipe.updatedAt } : {}),
    author: ORGANIZATION,
    publisher: ORGANIZATION,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    ...(recipe.cover ? { image: absoluteAssetUrl(recipe.cover) } : {}),
    recipeYield: toLatinDigits(recipe.serves),
    prepTime: isoDuration(recipe.prepMinutes),
    cookTime: isoDuration(recipe.cookMinutes),
    totalTime: isoDuration(recipe.totalMinutes),
    recipeCategory: strings.category[recipe.category],
    ...(recipe.cuisine ? { recipeCuisine: recipe.cuisine } : {}),
    ...(recipe.tags.length > 0 ? { keywords: recipe.tags.join(', ') } : {}),
    recipeIngredient: recipe.ingredients.flatMap((group) => group.items.map(ingredientLine)),
    recipeInstructions: recipe.steps.map((step) => ({
      '@type': 'HowToStep',
      ...(step.title ? { name: step.title } : {}),
      text: step.text,
    })),
  };
}

export function definedTermJsonLd(term: GlossaryRecord): JsonLdData {
  const termSetUrl = absoluteUrl('/glossary');
  const url = absoluteUrl(term.href);
  const termSetId = `${termSetUrl}#defined-term-set`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DefinedTermSet',
        '@id': termSetId,
        name: strings.glossary.indexTitle,
        url: termSetUrl,
        inLanguage: 'fa',
      },
      {
        '@type': 'DefinedTerm',
        '@id': `${url}#term`,
        name: term.term,
        description: term.definition,
        url,
        inLanguage: 'fa',
        inDefinedTermSet: { '@id': termSetId },
        ...(term.aliases.length > 0 ? { alternateName: [...term.aliases] } : {}),
      },
    ],
  };
}

export type BreadcrumbEntry = {
  readonly name: string;
  readonly href: string;
};

export function breadcrumbJsonLd(items: readonly BreadcrumbEntry[]): JsonLdData {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

export const homeBreadcrumb: BreadcrumbEntry = {
  name: strings.nav.home,
  href: '/',
};
