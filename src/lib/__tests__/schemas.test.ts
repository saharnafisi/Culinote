import { describe, expect, it } from 'vitest';
import { articleSchema, glossarySchema, recipeSchema, taxonomySchema } from '../schemas';

const summary =
  'این خلاصهٔ آزمایشی برای سنجش بارگذار محتوا نوشته شده است و باید بیش از شصت نویسه داشته باشد.';

const definition =
  'این تعریف آزمایشی برای سنجش طرح‌وارهٔ واژه‌نامه نوشته شده است و باید بین هشتاد تا دویست و بیست نویسه باشد تا معتبر شمرده شود.';

const validArticle = {
  title: 'عنوان آزمایشی برای بارگذار محتوا',
  slug: 'test-article',
  section: 'science',
  summary,
  level: 'beginner',
  tags: ['حرارت'],
  references: [{ title: 'منبع آزمایشی' }],
  publishedAt: '2020-01-01',
};

const validRecipe = {
  title: 'سس آزمایشی',
  slug: 'test-recipe',
  summary,
  tags: ['سس‌ها'],
  category: 'sauce',
  serves: '۲ نفر',
  prepMinutes: 5,
  cookMinutes: 5,
  ingredients: [
    {
      group: 'سس',
      items: [{ quantity: '۴۰', unit: 'گرم', name: 'کره' }, { quantity: null, name: 'نمک' }],
    },
  ],
  steps: [{ text: 'مواد را هم بزنید.' }],
  techniques: ['techniques/roux'],
  publishedAt: '2020-01-01',
};

describe('articleSchema', () => {
  it('accepts a valid article and applies defaults', () => {
    const result = articleSchema.parse(validArticle);
    expect(result.draft).toBe(false);
    expect(result.featured).toBe(false);
    expect(result.related).toEqual([]);
  });

  it('rejects a title ending with a period', () => {
    const result = articleSchema.safeParse({
      ...validArticle,
      title: 'عنوان آزمایشی برای بارگذار محتوا.',
    });
    expect(result.success).toBe(false);
  });

  it('rejects markdown in summary', () => {
    const result = articleSchema.safeParse({ ...validArticle, summary: `${summary} **بولد**` });
    expect(result.success).toBe(false);
  });

  it('requires coverAlt when cover is present', () => {
    const result = articleSchema.safeParse({ ...validArticle, cover: '/images/a/b.jpg' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['coverAlt']);
    }
  });

  it('requires a reference for science/methods/techniques/ingredients', () => {
    const result = articleSchema.safeParse({ ...validArticle, references: [] });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['references']);
    }
  });

  it('rejects duplicate tags and non-Persian tags', () => {
    expect(articleSchema.safeParse({ ...validArticle, tags: ['حرارت', 'حرارت'] }).success).toBe(
      false,
    );
    expect(articleSchema.safeParse({ ...validArticle, tags: ['heat'] }).success).toBe(false);
  });

  it('rejects an invalid slug and a future date', () => {
    expect(articleSchema.safeParse({ ...validArticle, slug: 'Bad Slug' }).success).toBe(false);
    expect(articleSchema.safeParse({ ...validArticle, publishedAt: '2999-01-01' }).success).toBe(
      false,
    );
  });

  it('normalises a YAML Date into an ISO date', () => {
    const result = articleSchema.parse({ ...validArticle, publishedAt: new Date('2020-05-02') });
    expect(result.publishedAt).toBe('2020-05-02');
  });
});

describe('recipeSchema', () => {
  it('parses numeric strings and null quantities', () => {
    const result = recipeSchema.parse(validRecipe);
    expect(result.ingredients[0]?.items[0]?.quantity).toBe(40);
    expect(result.ingredients[0]?.items[1]?.quantity).toBeNull();
    expect(result.section).toBe('recipes');
    expect(result.difficulty).toBe('beginner');
  });

  it('requires at least one step', () => {
    expect(recipeSchema.safeParse({ ...validRecipe, steps: [] }).success).toBe(false);
  });

  it('rejects a non-numeric quantity', () => {
    const result = recipeSchema.safeParse({
      ...validRecipe,
      ingredients: [{ items: [{ quantity: 'کمی', name: 'نمک' }] }],
    });
    expect(result.success).toBe(false);
  });
});

describe('glossarySchema', () => {
  it('accepts a valid term', () => {
    const result = glossarySchema.parse({
      term: 'واکنش آزمایشی',
      slug: 'test-term',
      definition,
      aliases: ['تست'],
    });
    expect(result.term).toBe('واکنش آزمایشی');
    expect(result.seeAlso).toEqual([]);
  });

  it('rejects a too-short definition', () => {
    expect(
      glossarySchema.safeParse({ term: 'واکنش آزمایشی', slug: 'test-term', definition: 'کوتاه' })
        .success,
    ).toBe(false);
  });
});

describe('taxonomySchema', () => {
  it('rejects a name reused as another tag synonym', () => {
    const result = taxonomySchema.safeParse({
      tags: [
        { name: 'الف', synonyms: ['ب'] },
        { name: 'ب' },
      ],
    });
    expect(result.success).toBe(false);
  });

  it('accepts a valid taxonomy', () => {
    const result = taxonomySchema.parse({
      tags: [{ name: 'حرارت', id: 'heat', synonyms: ['گرما'] }],
    });
    expect(result.tags[0]?.id).toBe('heat');
  });
});