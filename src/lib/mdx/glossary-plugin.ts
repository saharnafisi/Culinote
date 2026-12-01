import type { Root } from 'mdast';
import type { Plugin } from 'unified';

/**
 * Glossary auto-link plugin, v1 (docs/08-roadmap.md M1-18).
 *
 * Conservative on purpose:
 * - exact term and alias matching only (ZWNJ/yeh-insensitivity is M2-08);
 * - the first occurrence of each term per document is linked once;
 * - headings, links, code, inline code, HTML, and MDX expressions are never
 *   entered, and MDX attributes/props are never touched;
 * - component children are ordinary prose and are still linked;
 * - the matched source characters are preserved verbatim in the link text;
 * - a glossary page passes `excludeSlug` so it never links to itself.
 */

export type GlossaryLinkTerm = {
  readonly slug: string;
  readonly term: string;
  readonly aliases?: readonly string[];
};

export type GlossaryPluginOptions = {
  readonly terms: readonly GlossaryLinkTerm[];
  readonly excludeSlug?: string;
};

type AnyNode = {
  type: string;
  value?: string;
  children?: AnyNode[];
  attributes?: unknown[];
  name?: string;
};

type Candidate = {
  readonly slug: string;
  readonly pattern: RegExp;
};

const BLOCKED_TYPES = new Set([
  'heading',
  'link',
  'linkReference',
  'code',
  'inlineCode',
  'html',
  'yaml',
  'definition',
  'mdxFlowExpression',
  'mdxTextExpression',
]);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Word-boundary match: no letter/mark/ZWNJ immediately before or after.
 * Lookbehind is supported by every runtime the site targets (Node 18+, all
 * modern browsers).
 */
function termPattern(term: string): RegExp {
  return new RegExp(
    `(?<![\\p{L}\\p{M}\\u200c])${escapeRegExp(term)}(?![\\p{L}\\p{M}\\u200c])`,
    'u',
  );
}

function buildCandidates(
  terms: readonly GlossaryLinkTerm[],
  excludeSlug: string | undefined,
): Candidate[] {
  const textToSlug = new Map<string, string>();
  for (const term of terms) {
    if (term.slug === excludeSlug) continue;
    if (term.term.trim()) textToSlug.set(term.term, term.slug);
    for (const alias of term.aliases ?? []) {
      if (alias.trim()) textToSlug.set(alias, term.slug);
    }
  }
  return [...textToSlug.entries()]
    .sort(([a], [b]) => b.length - a.length)
    .map(([text, slug]) => ({ slug, pattern: termPattern(text) }));
}

function glossaryNode(slug: string, term: string): AnyNode {
  return {
    type: 'mdxJsxTextElement',
    name: 'GlossaryTerm',
    attributes: [
      { type: 'mdxJsxAttribute', name: 'slug', value: slug },
      { type: 'mdxJsxAttribute', name: 'term', value: term },
    ],
    children: [{ type: 'text', value: term }],
  };
}

function linkText(value: string, candidates: readonly Candidate[], used: Set<string>): AnyNode[] | null {
  const output: AnyNode[] = [];
  let cursor = 0;

  while (cursor < value.length) {
    const remaining = value.slice(cursor);
    let best: { index: number; length: number; slug: string; text: string } | null = null;

    for (const candidate of candidates) {
      if (used.has(candidate.slug)) continue;
      const match = candidate.pattern.exec(remaining);
      if (!match) continue;
      const index = match.index;
      if (!best || index < best.index || (index === best.index && match[0].length > best.length)) {
        best = { index, length: match[0].length, slug: candidate.slug, text: match[0] };
      }
    }

    if (!best) break;
    if (best.index > 0) output.push({ type: 'text', value: remaining.slice(0, best.index) });
    output.push(glossaryNode(best.slug, best.text));
    used.add(best.slug);
    cursor += best.index + best.length;
  }

  if (output.length === 0) return null;
  const tail = value.slice(cursor);
  if (tail) output.push({ type: 'text', value: tail });
  return output;
}

function walk(parent: AnyNode, candidates: readonly Candidate[], used: Set<string>): void {
  const children = parent.children;
  if (!children) return;

  for (let index = 0; index < children.length; index += 1) {
    const child = children[index];
    if (!child) continue;

    if (child.type === 'text') {
      const replacement = linkText(child.value ?? '', candidates, used);
      if (replacement) {
        children.splice(index, 1, ...replacement);
        index += replacement.length - 1;
      }
      continue;
    }

    if (BLOCKED_TYPES.has(child.type)) continue;
    walk(child, candidates, used);
  }
}

export const glossaryPlugin: Plugin<[GlossaryPluginOptions], Root> = (options) => {
  return (tree) => {
    const candidates = buildCandidates(options.terms, options.excludeSlug);
    if (candidates.length === 0) return;
    walk(tree as unknown as AnyNode, candidates, new Set<string>());
  };
};