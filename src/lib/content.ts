import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { load as parseYaml } from 'js-yaml';
import type { ZodType } from 'zod';
import { readingMinutes } from './reading-time';
import { hasNonPersianArabicForms } from './normalize';
import {
  articleSchema,
  glossarySchema,
  pageSchema,
  recipeSchema,
  taxonomySchema,
  type ArticleFrontmatter,
  type GlossaryFrontmatter,
  type PageFrontmatter,
  type RecipeFrontmatter,
  type Taxonomy,
} from './schemas';
import { SECTION_IDS, type SectionId } from './sections';
import { extractToc, type TocEntry } from './toc';

/**
 * Content loader.
 *
 * Walks `content/`, validates each document against its schema, resolves
 * cross-references, and derives reading time and a table of contents. Every
 * failure throws a `ContentError` naming the file, the field, and the reason so
 * the build stops with an actionable message (docs/02-architecture.md §5).
 */

export type ContentKind = 'article' | 'recipe' | 'glossary' | 'page';

export type ContentRef = {
  readonly id: string;
  readonly kind: ContentKind;
  readonly title: string;
  readonly href: string;
  readonly summary?: string;
  readonly section?: SectionId | 'recipes' | 'glossary' | 'pages';
  readonly level?: string;
  readonly tags?: readonly string[];
};

type BaseRecord = {
  readonly id: string;
  readonly href: string;
  readonly file: string;
  readonly body: string;
};

export type ArticleRecord = ArticleFrontmatter &
  BaseRecord & {
    readonly kind: 'article';
    readonly readingMinutes: number;
    readonly toc: readonly TocEntry[];
    readonly relatedRefs: readonly ContentRef[];
    readonly previous?: ContentRef;
    readonly next?: ContentRef;
  };

export type RecipeRecord = RecipeFrontmatter &
  BaseRecord & {
    readonly kind: 'recipe';
    readonly totalMinutes: number;
    readonly readingMinutes: number;
    readonly toc: readonly TocEntry[];
    readonly techniqueRefs: readonly ContentRef[];
  };

export type GlossaryRecord = GlossaryFrontmatter &
  BaseRecord & {
    readonly kind: 'glossary';
    readonly seeAlsoRefs: readonly ContentRef[];
    readonly relatedRefs: readonly ContentRef[];
  };

export type PageRecord = PageFrontmatter & BaseRecord & { readonly kind: 'page' };

export type ContentRecord = ArticleRecord | RecipeRecord | GlossaryRecord | PageRecord;

export class ContentError extends Error {
  readonly file: string;
  readonly field?: string;

  constructor(file: string, message: string, field?: string) {
    super(field ? `${file} → ${field} → ${message}` : `${file} → ${message}`);
    this.name = 'ContentError';
    this.file = file;
    this.field = field;
  }
}

export type ContentLibrary = {
  readonly taxonomy: Taxonomy;
  readonly articles: readonly ArticleRecord[];
  readonly recipes: readonly RecipeRecord[];
  readonly glossary: readonly GlossaryRecord[];
  readonly pages: readonly PageRecord[];
  getArticle(section: SectionId, slug: string): ArticleRecord | undefined;
  getArticlesBySection(section: SectionId): readonly ArticleRecord[];
  getRecipe(slug: string): RecipeRecord | undefined;
  getGlossaryTerm(slug: string): GlossaryRecord | undefined;
  getPage(slug: string): PageRecord | undefined;
  getRecordById(id: string): ContentRecord | undefined;
};

type RawDoc = {
  readonly file: string;
  readonly data: unknown;
  readonly body: string;
  readonly source: string;
};

const ARABIC_FORM_CHARS = ['\u064a', '\u0649', '\u0643'] as const;

function displayPath(absolute: string): string {
  return path.relative(process.cwd(), absolute).split(path.sep).join('/');
}

function listMdxFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listMdxFiles(full));
    else if (entry.isFile() && entry.name.endsWith('.mdx')) files.push(full);
  }
  return files.sort();
}

function parseFile(file: string): RawDoc {
  const source = readFileSync(file, 'utf8');
  const display = displayPath(file);
  let parsed: ReturnType<typeof matter>;
  try {
    parsed = matter(source);
  } catch (error) {
    throw new ContentError(display, `front matter could not be parsed: ${(error as Error).message}`);
  }
  return { file: display, data: parsed.data, body: parsed.content, source };
}

/** Content must use Persian yeh/kaf; Arabic forms are a build failure. */
function assertPersianForms(doc: RawDoc): void {
  if (!hasNonPersianArabicForms(doc.source)) return;

  const index = ARABIC_FORM_CHARS.reduce((found, char) => {
    const position = doc.source.indexOf(char);
    if (position === -1) return found;
    return found === -1 || position < found ? position : found;
  }, -1);

  const line = index === -1 ? 0 : doc.source.slice(0, index).split(/\r?\n/).length;
  const char = index === -1 ? '' : doc.source[index];
  const label = char === '\u0643' ? 'Arabic kaf (U+0643)' : 'Arabic yeh (U+064A/U+0649)';
  throw new ContentError(
    doc.file,
    `${label} found on line ${line}; use the Persian form (ی/ک)`,
  );
}

function validate<T>(schema: ZodType<T>, data: unknown, file: string): T {
  const result = schema.safeParse(data);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const field = issue?.path.map((segment) => String(segment)).join('.');
  return throwInvalid(file, issue?.message ?? 'invalid front matter', field);
}

function throwInvalid(file: string, message: string, field: string | undefined): never {
  throw new ContentError(file, message, field || undefined);
}

function loadTaxonomy(root: string): Taxonomy {
  const file = path.join(root, 'taxonomy.yml');
  const display = displayPath(file);
  if (!existsSync(file)) {
    throw new ContentError(display, 'taxonomy file is missing');
  }
  let raw: unknown;
  try {
    raw = parseYaml(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new ContentError(display, `could not be parsed: ${(error as Error).message}`);
  }
  return validate(taxonomySchema, raw, display);
}

type TagEntry = { readonly name: string; readonly id?: string };

function createTagResolver(taxonomy: Taxonomy): (tag: string, file: string) => TagEntry {
  const map = new Map<string, TagEntry>();
  for (const tag of taxonomy.tags) {
    const entry: TagEntry = tag.id ? { name: tag.name, id: tag.id } : { name: tag.name };
    map.set(tag.name, entry);
    for (const synonym of tag.synonyms) map.set(synonym, entry);
  }
  return (tag, file) => {
    const entry = map.get(tag);
    if (!entry) {
      throw new ContentError(file, `tag "${tag}" is not listed in content/taxonomy.yml`, 'tags');
    }
    return entry;
  };
}

function toContentRef(record: ContentRecord): ContentRef {
  switch (record.kind) {
    case 'article':
      return {
        id: record.id,
        kind: 'article',
        title: record.title,
        href: record.href,
        summary: record.summary,
        section: record.section,
        level: record.level,
        tags: record.tags,
      };
    case 'recipe':
      return {
        id: record.id,
        kind: 'recipe',
        title: record.title,
        href: record.href,
        summary: record.summary,
        section: 'recipes',
      };
    case 'glossary':
      return {
        id: record.id,
        kind: 'glossary',
        title: record.term,
        href: record.href,
        summary: record.definition,
        section: 'glossary',
      };
    case 'page':
      return {
        id: record.id,
        kind: 'page',
        title: record.title,
        href: record.href,
        summary: record.summary,
        section: 'pages',
      };
  }
}

function compareArticles(a: ArticleFrontmatter, b: ArticleFrontmatter): number {
  const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
  const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
  if (orderA !== orderB) return orderA - orderB;
  return a.publishedAt.localeCompare(b.publishedAt);
}

type PendingArticle = {
  readonly kind: 'article';
  readonly frontmatter: ArticleFrontmatter;
  readonly file: string;
  readonly body: string;
  readonly section: SectionId;
  readonly id: string;
};

type PendingRecipe = {
  readonly kind: 'recipe';
  readonly frontmatter: RecipeFrontmatter;
  readonly file: string;
  readonly body: string;
  readonly id: string;
};

type PendingGlossary = {
  readonly kind: 'glossary';
  readonly frontmatter: GlossaryFrontmatter;
  readonly file: string;
  readonly body: string;
  readonly id: string;
};

type PendingPage = {
  readonly kind: 'page';
  readonly frontmatter: PageFrontmatter;
  readonly file: string;
  readonly body: string;
  readonly id: string;
};

type Pending = PendingArticle | PendingRecipe | PendingGlossary | PendingPage;

export function createContentLibrary(root: string): ContentLibrary {
  const taxonomy = loadTaxonomy(root);
  const resolveTag = createTagResolver(taxonomy);

  const seen = new Map<string, string>();
  const pending: Pending[] = [];

  const register = (id: string, file: string): void => {
    const existing = seen.get(id);
    if (existing) {
      throw new ContentError(file, `slug "${id}" is already used by ${existing}`, 'slug');
    }
    seen.set(id, file);
  };

  const read = (file: string): RawDoc => {
    const doc = parseFile(file);
    assertPersianForms(doc);
    return doc;
  };

  // Articles — one directory per pillar.
  const articleDirs: Array<{ section: SectionId; dir: string }> = SECTION_IDS.map((section) => ({
    section,
    dir: path.join(root, section),
  }));
  for (const { section, dir } of articleDirs) {
    for (const file of listMdxFiles(dir)) {
      const doc = read(file);
      const frontmatter = validate(articleSchema, doc.data, doc.file);
      if (frontmatter.section !== section) {
        throw new ContentError(
          doc.file,
          `field "section" is "${frontmatter.section}" but the file lives in content/${section}/`,
          'section',
        );
      }
      const id = `${section}/${frontmatter.slug}`;
      register(id, doc.file);
      pending.push({
        kind: 'article',
        frontmatter: canonicalizeArticleTags(frontmatter, doc.file, resolveTag),
        file: doc.file,
        body: doc.body,
        section,
        id,
      });
    }
  }

  for (const file of listMdxFiles(path.join(root, 'recipes'))) {
    const doc = read(file);
    const frontmatter = validate(recipeSchema, doc.data, doc.file);
    const id = `recipes/${frontmatter.slug}`;
    register(id, doc.file);
    pending.push({
      kind: 'recipe',
      frontmatter: canonicalizeArticleTags(frontmatter, doc.file, resolveTag),
      file: doc.file,
      body: doc.body,
      id,
    });
  }

  for (const file of listMdxFiles(path.join(root, 'glossary'))) {
    const doc = read(file);
    const frontmatter = validate(glossarySchema, doc.data, doc.file);
    const id = `glossary/${frontmatter.slug}`;
    register(id, doc.file);
    pending.push({ kind: 'glossary', frontmatter, file: doc.file, body: doc.body, id });
  }

  for (const file of listMdxFiles(path.join(root, 'pages'))) {
    const doc = read(file);
    const frontmatter = validate(pageSchema, doc.data, doc.file);
    const id = `pages/${frontmatter.slug}`;
    register(id, doc.file);
    pending.push({ kind: 'page', frontmatter, file: doc.file, body: doc.body, id });
  }

  // Resolve references against published records only.
  const publishable = pending.filter((doc) => !isDraft(doc));
  const refById = new Map<string, ContentRef>();
  for (const doc of publishable) refById.set(doc.id, toRecordRef(doc));

  const resolveRefs = (
    ids: readonly string[],
    file: string,
    field: string,
    selfId: string,
  ): ContentRef[] => {
    const refs: ContentRef[] = [];
    const used = new Set<string>();
    for (const id of ids) {
      if (id === selfId) {
        throw new ContentError(file, `must not reference itself (${id})`, field);
      }
      const ref = refById.get(id);
      if (!ref) {
        throw new ContentError(
          file,
          `reference "${id}" does not resolve to a published document`,
          field,
        );
      }
      if (used.has(id)) continue;
      used.add(id);
      refs.push(ref);
    }
    return refs;
  };

  const articles: ArticleRecord[] = [];
  for (const doc of pending) {
    if (doc.kind !== 'article' || isDraft(doc)) continue;
    articles.push({
      ...doc.frontmatter,
      kind: 'article',
      id: doc.id,
      href: `/${doc.section}/${doc.frontmatter.slug}`,
      file: doc.file,
      body: doc.body,
      readingMinutes: readingMinutes(doc.body),
      toc: extractToc(doc.body),
      relatedRefs: resolveRefs(doc.frontmatter.related, doc.file, 'related', doc.id),
    });
  }

  const recipes: RecipeRecord[] = [];
  for (const doc of pending) {
    if (doc.kind !== 'recipe' || isDraft(doc)) continue;
    recipes.push({
      ...doc.frontmatter,
      kind: 'recipe',
      id: doc.id,
      href: `/recipes/${doc.frontmatter.slug}`,
      file: doc.file,
      body: doc.body,
      totalMinutes:
        doc.frontmatter.totalMinutes ??
        doc.frontmatter.prepMinutes + doc.frontmatter.cookMinutes,
      readingMinutes: readingMinutes(doc.body),
      toc: extractToc(doc.body),
      techniqueRefs: resolveRefs(doc.frontmatter.techniques, doc.file, 'techniques', doc.id),
    });
  }

  const glossary: GlossaryRecord[] = [];
  for (const doc of pending) {
    if (doc.kind !== 'glossary') continue;
    glossary.push({
      ...doc.frontmatter,
      kind: 'glossary',
      id: doc.id,
      href: `/glossary/${doc.frontmatter.slug}`,
      file: doc.file,
      body: doc.body,
      seeAlsoRefs: resolveRefs(doc.frontmatter.seeAlso, doc.file, 'seeAlso', doc.id),
      relatedRefs: resolveRefs(doc.frontmatter.related, doc.file, 'related', doc.id),
    });
  }

  const pages: PageRecord[] = [];
  for (const doc of pending) {
    if (doc.kind !== 'page') continue;
    pages.push({
      ...doc.frontmatter,
      kind: 'page',
      id: doc.id,
      href: `/${doc.frontmatter.slug}`,
      file: doc.file,
      body: doc.body,
    });
  }

  // Prev/next within a pillar, by explicit order then publication date.
  const bySection = new Map<SectionId, ArticleRecord[]>();
  for (const article of articles) {
    const list = bySection.get(article.section) ?? [];
    list.push(article);
    bySection.set(article.section, list);
  }
  for (const list of bySection.values()) {
    list.sort(compareArticles);
  }
  const finalArticles = articles.map((article) => {
    const list = bySection.get(article.section) ?? [];
    const index = list.indexOf(article);
    const previous = index > 0 ? toContentRef(list[index - 1] as ArticleRecord) : undefined;
    const next =
      index >= 0 && index < list.length - 1 ? toContentRef(list[index + 1] as ArticleRecord) : undefined;
    return { ...article, previous, next };
  });

  articles.length = 0;
  articles.push(...finalArticles);
  articles.sort((a, b) => a.section.localeCompare(b.section) || compareArticles(a, b));
  recipes.sort((a, b) => a.title.localeCompare(b.title, 'fa'));

  const articlesById = new Map<string, ArticleRecord>();
  for (const article of articles) articlesById.set(article.id, article);
  const recipesBySlug = new Map<string, RecipeRecord>();
  for (const recipe of recipes) recipesBySlug.set(recipe.slug, recipe);
  const glossaryBySlug = new Map<string, GlossaryRecord>();
  for (const term of glossary) glossaryBySlug.set(term.slug, term);
  const pagesBySlug = new Map<string, PageRecord>();
  for (const page of pages) pagesBySlug.set(page.slug, page);
  const recordById = new Map<string, ContentRecord>();
  for (const record of [...articles, ...recipes, ...glossary, ...pages]) {
    recordById.set(record.id, record);
  }

  return {
    taxonomy,
    articles,
    recipes,
    glossary,
    pages,
    getArticle: (section, slug) => articlesById.get(`${section}/${slug}`),
    getArticlesBySection: (section) => articles.filter((article) => article.section === section),
    getRecipe: (slug) => recipesBySlug.get(slug),
    getGlossaryTerm: (slug) => glossaryBySlug.get(slug),
    getPage: (slug) => pagesBySlug.get(slug),
    getRecordById: (id) => recordById.get(id),
  };
}

function isDraft(doc: Pending): boolean {
  return (doc.kind === 'article' || doc.kind === 'recipe') && doc.frontmatter.draft;
}

function toRecordRef(doc: Pending): ContentRef {
  switch (doc.kind) {
    case 'article':
      return {
        id: doc.id,
        kind: 'article',
        title: doc.frontmatter.title,
        href: `/${doc.section}/${doc.frontmatter.slug}`,
        summary: doc.frontmatter.summary,
        section: doc.section,
        level: doc.frontmatter.level,
        tags: doc.frontmatter.tags,
      };
    case 'recipe':
      return {
        id: doc.id,
        kind: 'recipe',
        title: doc.frontmatter.title,
        href: `/recipes/${doc.frontmatter.slug}`,
        summary: doc.frontmatter.summary,
        section: 'recipes',
      };
    case 'glossary':
      return {
        id: doc.id,
        kind: 'glossary',
        title: doc.frontmatter.term,
        href: `/glossary/${doc.frontmatter.slug}`,
        summary: doc.frontmatter.definition,
        section: 'glossary',
      };
    case 'page':
      return {
        id: doc.id,
        kind: 'page',
        title: doc.frontmatter.title,
        href: `/${doc.frontmatter.slug}`,
        summary: doc.frontmatter.summary,
        section: 'pages',
      };
  }
}

function canonicalizeArticleTags<
  T extends { tags: readonly string[] },
>(frontmatter: T, file: string, resolveTag: (tag: string, file: string) => TagEntry): T {
  const canonical = frontmatter.tags.map((tag) => resolveTag(tag, file).name);
  // Two synonyms can canonicalise to the same tag; keep the first occurrence.
  const tags = [...new Set(canonical)];
  return { ...frontmatter, tags };
}

let defaultLibrary: ContentLibrary | undefined;

export function contentRoot(): string {
  return process.env['CULINOTE_CONTENT_ROOT'] ?? path.join(process.cwd(), 'content');
}

/** Build-wide singleton; the loader is deterministic within a single build. */
export function getContent(): ContentLibrary {
  defaultLibrary ??= createContentLibrary(contentRoot());
  return defaultLibrary;
}

export function getGlossaryTermsForLinking(): ReadonlyArray<{
  readonly slug: string;
  readonly term: string;
  readonly aliases: readonly string[];
}> {
  return getContent().glossary.map((term) => ({
    slug: term.slug,
    term: term.term,
    aliases: term.aliases,
  }));
}
