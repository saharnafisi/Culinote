import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getContent } from '../src/lib/content';
import { normalizeForSearch } from '../src/lib/normalize';
import type { SearchDocument, SearchIndexData } from '../src/lib/search';
import { SEARCH_INDEX_VERSION } from '../src/lib/search';
import { localPagePath } from '../src/lib/site';

/**
 * Build-time search index (`docs/02-architecture.md` §6, M1-20).
 *
 * One record per published document. Titles, summaries, and tags stay in their
 * display form; the body is stripped of markdown/MDX and normalized so it
 * matches the client's query normalization. Drafts never reach the loader, so
 * they cannot enter the index. Output is deterministic: records are sorted by
 * id and no build timestamp is written.
 */

export function stripMdxToPlainText(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/~~~[\s\S]*?~~~/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^[>*+-]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/[*_~`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function indexableText(source: string): string {
  return normalizeForSearch(stripMdxToPlainText(source));
}

function recipeBody(recipe: ReturnType<typeof getContent>['recipes'][number]): string {
  const ingredients = recipe.ingredients.flatMap((group) =>
    group.items.map((item) =>
      [item.quantity === null ? '' : String(item.quantity), item.unit, item.name, item.note]
        .filter(Boolean)
        .join(' '),
    ),
  );
  const steps = recipe.steps.map((step) => [step.title, step.text].filter(Boolean).join(' '));

  return indexableText([recipe.body, ...ingredients, ...steps, ...recipe.tips].join(' '));
}

export function buildRecords(): SearchDocument[] {
  const content = getContent();
  const records: SearchDocument[] = [];

  for (const article of content.articles) {
    records.push({
      id: article.id,
      title: article.title,
      summary: article.summary,
      section: article.section,
      tags: article.tags,
      level: article.level,
      url: localPagePath(article.href),
      body: indexableText(article.body),
    });
  }

  for (const recipe of content.recipes) {
    records.push({
      id: recipe.id,
      title: recipe.title,
      summary: recipe.summary,
      section: 'recipes',
      tags: recipe.tags,
      level: recipe.difficulty,
      url: localPagePath(recipe.href),
      body: recipeBody(recipe),
    });
  }

  for (const term of content.glossary) {
    records.push({
      id: term.id,
      title: term.term,
      summary: term.definition,
      section: 'glossary',
      tags: term.aliases,
      url: localPagePath(term.href),
      body: indexableText(term.body ?? ''),
    });
  }

  for (const page of content.pages) {
    if (!page.searchable) continue;
    records.push({
      id: page.id,
      title: page.title,
      summary: page.summary,
      section: 'pages',
      tags: [],
      url: localPagePath(page.href),
      body: indexableText(page.body),
    });
  }

  return records.sort((a, b) => a.id.localeCompare(b.id));
}

function main(): void {
  const destination = path.join(process.cwd(), 'public', 'search-index.json');
  const data: SearchIndexData = {
    version: SEARCH_INDEX_VERSION,
    records: buildRecords(),
  };

  mkdirSync(path.dirname(destination), { recursive: true });
  writeFileSync(destination, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  process.stdout.write(`search index: ${data.records.length} records → public/search-index.json\n`);
}

const entryPoint = process.argv[1];
if (entryPoint && import.meta.url === pathToFileURL(entryPoint).href) {
  main();
}
