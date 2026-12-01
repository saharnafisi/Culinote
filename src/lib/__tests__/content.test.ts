import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ContentError, createContentLibrary } from '../content';

let root: string;

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'culinote-content-'));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

function write(relative: string, content: string): void {
  const file = path.join(root, relative);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
}

const TAXONOMY = [
  'tags:',
  '  - name: حرارت',
  '    id: heat',
  '    synonyms:',
  '      - گرما',
  '  - name: سس‌ها',
  '    id: sauces',
].join('\n');

const SUMMARY =
  'این خلاصهٔ آزمایشی برای سنجش بارگذار محتوا نوشته شده است و باید بیش از شصت نویسه داشته باشد.';

type ArticleOptions = {
  slug?: string;
  section?: string;
  body?: string;
  tags?: readonly string[];
  extraFrontMatter?: string;
};

function articleFile(options: ArticleOptions = {}): string {
  const {
    slug = 'test-article',
    section = 'science',
    body = '## سرآغاز\n\nمتن بدنه.',
    tags = ['حرارت'],
    extraFrontMatter = '',
  } = options;
  return [
    '---',
    'title: "عنوان آزمایشی برای بارگذار محتوا"',
    `slug: ${slug}`,
    `section: ${section}`,
    `summary: "${SUMMARY}"`,
    'level: beginner',
    'tags:',
    ...tags.map((tag) => `  - ${tag}`),
    'references:',
    '  - title: منبع آزمایشی',
    'publishedAt: 2020-01-01',
    extraFrontMatter,
    '---',
    '',
    body,
    '',
  ].join('\n');
}

function expectContentError(run: () => unknown): ContentError {
  try {
    run();
  } catch (error) {
    if (error instanceof ContentError) return error;
    throw error;
  }
  throw new Error('expected a ContentError');
}

describe('createContentLibrary', () => {
  it('loads a valid library and derives toc, reading time, and refs', () => {
    write('taxonomy.yml', TAXONOMY);
    write('science/test-article.mdx', articleFile());
    write(
      'techniques/roux.mdx',
      articleFile({
        slug: 'roux',
        section: 'techniques',
        body: '## رُو\n\nمتن کافی برای شمارش واژه‌ها.',
        extraFrontMatter: 'related:\n  - science/test-article',
      }),
    );

    const library = createContentLibrary(root);
    expect(library.articles).toHaveLength(2);

    const article = library.getArticle('science', 'test-article');
    expect(article?.title).toBe('عنوان آزمایشی برای بارگذار محتوا');
    expect(article?.toc).toEqual([{ id: 'سرآغاز', text: 'سرآغاز', depth: 2 }]);
    expect(article?.readingMinutes).toBeGreaterThanOrEqual(1);

    const roux = library.getArticle('techniques', 'roux');
    expect(roux?.relatedRefs[0]?.id).toBe('science/test-article');
  });

  it('maps synonyms to the canonical tag and removes duplicates', () => {
    write('taxonomy.yml', TAXONOMY);
    write(
      'science/test-article.mdx',
      articleFile({ tags: ['حرارت', 'گرما'] }),
    );

    const library = createContentLibrary(root);
    expect(library.getArticle('science', 'test-article')?.tags).toEqual(['حرارت']);
  });

  it('rejects duplicate slugs and names both files', () => {
    write('taxonomy.yml', TAXONOMY);
    write('science/one.mdx', articleFile({ slug: 'same-slug' }));
    write('science/two.mdx', articleFile({ slug: 'same-slug' }));

    const error = expectContentError(() => createContentLibrary(root));
    expect(error.field).toBe('slug');
    expect(error.message).toContain('same-slug');
  });

  it('rejects an unresolved reference', () => {
    write('taxonomy.yml', TAXONOMY);
    write(
      'science/test-article.mdx',
      articleFile({ extraFrontMatter: 'related:\n  - science/missing-article' }),
    );

    const error = expectContentError(() => createContentLibrary(root));
    expect(error.field).toBe('related');
    expect(error.message).toContain('science/missing-article');
  });

  it('rejects a missing required field', () => {
    write('taxonomy.yml', TAXONOMY);
    write(
      'science/test-article.mdx',
      articleFile().replace(`summary: "${SUMMARY}"\n`, ''),
    );

    const error = expectContentError(() => createContentLibrary(root));
    expect(error.field).toBe('summary');
    expect(error.file).toContain('science/test-article.mdx');
  });

  it('rejects Arabic yeh/kaf in content', () => {
    write('taxonomy.yml', TAXONOMY);
    write('science/test-article.mdx', articleFile({ body: '## سرآغاز\n\nمتني با yeh عربي: مي‌شود.' }));

    const error = expectContentError(() => createContentLibrary(root));
    expect(error.message).toContain('Arabic yeh');
  });

  it('rejects a tag that is not in the taxonomy', () => {
    write('taxonomy.yml', TAXONOMY);
    write('science/test-article.mdx', articleFile().replace('  - حرارت', '  - نامعلوم'));

    const error = expectContentError(() => createContentLibrary(root));
    expect(error.field).toBe('tags');
    expect(error.message).toContain('نامعلوم');
  });

  it('rejects a section that does not match its directory', () => {
    write('taxonomy.yml', TAXONOMY);
    write('science/test-article.mdx', articleFile({ section: 'methods' }));

    const error = expectContentError(() => createContentLibrary(root));
    expect(error.field).toBe('section');
  });

  it('rejects a cover without alt text', () => {
    write('taxonomy.yml', TAXONOMY);
    write('science/test-article.mdx', articleFile({ extraFrontMatter: 'cover: /images/science/x.jpg' }));

    const error = expectContentError(() => createContentLibrary(root));
    expect(error.field).toBe('coverAlt');
  });

  it('rejects a missing taxonomy file', () => {
    write('science/test-article.mdx', articleFile());
    const error = expectContentError(() => createContentLibrary(root));
    expect(error.message).toContain('taxonomy');
  });
});