import { toString } from 'mdast-util-to-string';
import type { Heading, Root } from 'mdast';
import { visit } from 'unist-util-visit';
import type { Plugin } from 'unified';
import { createSlugRegistry, slugifyHeading } from '../toc';

/**
 * Add `id` and `tabIndex={-1}` to h2–h4 headings.
 *
 * Ids are produced by the same helpers as `extractToc`, so the rendered
 * anchors and the table of contents always match. `tabIndex=-1` lets a TOC
 * click move focus to the target heading (docs/07-quality-seo-a11y.md §5).
 */
export const remarkHeadingIds: Plugin<[], Root> = () => (tree) => {
  const nextSlug = createSlugRegistry();

  visit(tree, 'heading', (node: Heading) => {
    if (node.depth < 2 || node.depth > 4) return;

    const text = toString(node);
    if (!text.trim()) return;

    const id = nextSlug(slugifyHeading(text));
    node.data = {
      ...node.data,
      hProperties: { ...node.data?.hProperties, id, tabIndex: -1 },
    };
  });
};
