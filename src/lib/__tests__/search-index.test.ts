import { describe, expect, it } from 'vitest';
import { buildRecords, stripMdxToPlainText } from '../../../scripts/build-search-index';
import { normalizeForSearch } from '../normalize';

describe('stripMdxToPlainText', () => {
  it('removes headings, emphasis, links, code fences, and JSX tags', () => {
    const source = [
      '## واکنش میلارد',
      '',
      '**متن** با [پیوند](/science/x) و `کد`.',
      '',
      '```',
      'const hidden = true;',
      '```',
      '',
      '<Callout type="tip">نکته</Callout>',
      '',
      '<!-- یادداشت -->',
    ].join('\n');

    const plain = stripMdxToPlainText(source);

    expect(plain).toContain('واکنش میلارد');
    expect(plain).toContain('متن با پیوند و کد');
    expect(plain).toContain('نکته');
    expect(plain).not.toContain('hidden');
    expect(plain).not.toContain('Callout');
    expect(plain).not.toContain('##');
    expect(plain).not.toContain('**');
    expect(plain).not.toContain('یادداشت');
  });
});

describe('buildRecords', () => {
  const records = buildRecords();

  it('indexes every published document exactly once', () => {
    const ids = records.map((record) => record.id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toContain('science/maillard-reaction');
    expect(ids).toContain('techniques/roux');
    expect(ids).toContain('recipes/bechamel-sauce');
    expect(ids.length).toBeGreaterThanOrEqual(9);
  });

  it('sorts records by id for deterministic output', () => {
    expect(records.map((record) => record.id)).toEqual(
      [...records.map((record) => record.id)].sort((a, b) => a.localeCompare(b)),
    );
  });

  it('uses page URLs with a trailing slash and no base path', () => {
    for (const record of records) {
      expect(record.url.startsWith('/')).toBe(true);
      expect(record.url.endsWith('/')).toBe(true);
      expect(record.url).not.toContain('//');
    }
  });

  it('normalizes body text the same way as a query', () => {
    const article = records.find((record) => record.id === 'science/maillard-reaction');

    expect(article?.body).toBe(normalizeForSearch(article?.body ?? ''));
    expect(article?.body).not.toContain('\u200c');
    expect(article?.body).not.toContain('#');
  });

  it('includes recipe ingredients and steps in the body', () => {
    const recipe = records.find((record) => record.id === 'recipes/bechamel-sauce');

    expect(recipe?.section).toBe('recipes');
    expect(recipe?.body).toContain('شیر');
    expect(recipe?.body.length).toBeGreaterThan(100);
  });

  it('keeps display text for titles and summaries', () => {
    const article = records.find((record) => record.id === 'techniques/roux');

    expect(article?.title).toContain('رُو');
    expect(article?.summary.length).toBeGreaterThan(30);
  });

  it('does not index non-searchable static pages', () => {
    expect(records.some((record) => record.id === 'pages/about')).toBe(false);
  });
});
