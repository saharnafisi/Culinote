/**
 * Table-of-contents and heading-id derivation.
 *
 * Both the loader's line scan (`extractToc`) and the remark plugin
 * (`remark-heading-ids.ts`) must produce identical ids, so both call
 * `slugifyHeading` and `createSlugRegistry` from here.
 */

export type TocEntry = {
  readonly id: string;
  readonly text: string;
  readonly depth: 2 | 3;
};

const HEADING_PATTERN = /^(#{2,4})\s+(.+?)\s*#*\s*$/;
const FENCE_PATTERN = /^\s*(?:```|~~~)/;

/** Remove inline markdown so a heading's plain text is used for its id. */
export function stripInlineMarkdown(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\[[^\]]*\]/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Build an anchor id from heading text, keeping Persian letters intact. */
export function slugifyHeading(value: string): string {
  const slug = stripInlineMarkdown(value)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u200c\u200d]/g, '-')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'section';
}

/**
 * Returns a stateful generator that appends `-2`, `-3`… to repeated ids.
 * Call sites must run in document order (headings only) so the two pipelines
 * stay in lockstep.
 */
export function createSlugRegistry(): (base: string) => string {
  const counts = new Map<string, number>();
  return (base) => {
    const current = counts.get(base) ?? 0;
    counts.set(base, current + 1);
    return current === 0 ? base : `${base}-${current + 1}`;
  };
}

/**
 * Extract h2/h3 entries from raw MDX, skipping fenced code blocks. h4 headings
 * still advance the id registry so ids match the remark plugin exactly.
 */
export function extractToc(markdown: string): TocEntry[] {
  const entries: TocEntry[] = [];
  const nextSlug = createSlugRegistry();
  let inFence = false;

  for (const rawLine of markdown.split(/\r?\n/)) {
    if (FENCE_PATTERN.test(rawLine)) {
      inFence = !inFence;
      continue;
    }
    if (inFence) continue;

    const match = HEADING_PATTERN.exec(rawLine);
    if (!match) continue;

    const depth = match[1]?.length ?? 0;
    if (depth < 2 || depth > 4) continue;

    const text = stripInlineMarkdown(match[2] ?? '');
    if (!text) continue;

    const id = nextSlug(slugifyHeading(text));
    if (depth === 2 || depth === 3) {
      entries.push({ id, text, depth });
    }
  }

  return entries;
}