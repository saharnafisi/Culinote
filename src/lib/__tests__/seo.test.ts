import { describe, expect, it } from 'vitest';
import {
  HOME_TITLE,
  OG_IMAGE,
  createMetadata,
  glossaryTermTitle,
  recipeTitle,
  siteTitle,
} from '../seo';
import { absoluteAssetUrl, absoluteUrl } from '../site';
import { strings } from '../strings';

describe('title helpers', () => {
  it('composes the article and page pattern', () => {
    expect(siteTitle('رو')).toBe(`رو — ${strings.site.name}`);
  });

  it('composes the recipe pattern', () => {
    expect(recipeTitle('سس بشامل')).toBe(`سس بشامل — ${strings.seo.recipeSuffix}`);
  });

  it('composes the glossary pattern with the Persian question mark', () => {
    expect(glossaryTermTitle('امولسیون')).toBe(
      `امولسیون ${strings.glossary.termTitleSuffix} — ${strings.seo.glossarySuffix}`,
    );
  });
});

describe('createMetadata', () => {
  it('emits an absolute canonical URL with a trailing slash', () => {
    const metadata = createMetadata({
      title: siteTitle('رو'),
      description: 'توضیح آزمایشی',
      path: '/techniques/roux',
    });

    expect(metadata.alternates?.canonical).toBe(absoluteUrl('/techniques/roux'));
    expect(String(metadata.alternates?.canonical)).toMatch(/\/$/);
  });

  it('always declares fa_IR and the static OG image', () => {
    const metadata = createMetadata({
      title: HOME_TITLE,
      description: strings.site.description,
      path: '/',
    });
    const openGraph = metadata.openGraph as {
      locale?: string;
      images?: readonly { url?: string | URL }[];
    };

    expect(openGraph.locale).toBe('fa_IR');
    expect(openGraph.images?.[0]?.url).toBe(OG_IMAGE.url);
    expect(String(openGraph.images?.[0]?.url)).toBe(absoluteAssetUrl('/images/og/default.jpg'));
  });

  it('uses the article Open Graph type only for articles', () => {
    const article = createMetadata({
      title: siteTitle('رو'),
      description: 'توضیح آزمایشی',
      path: '/techniques/roux',
      type: 'article',
      publishedTime: '2026-02-12',
      tags: ['سس‌ها'],
    });
    const recipe = createMetadata({
      title: recipeTitle('سس بشامل'),
      description: 'توضیح آزمایشی',
      path: '/recipes/bechamel-sauce',
    });

    expect((article.openGraph as { type?: string }).type).toBe('article');
    expect((recipe.openGraph as { type?: string }).type).toBe('website');
  });

  it('uses an absolute title so no template is applied twice', () => {
    const metadata = createMetadata({
      title: HOME_TITLE,
      description: strings.site.description,
      path: '/',
    });

    expect(metadata.title).toEqual({ absolute: HOME_TITLE });
  });
});
