import { MDXRemote } from 'next-mdx-remote/rsc';
import { getGlossaryTermsForLinking } from '@/lib/content';
import { glossaryPlugin } from '@/lib/mdx/glossary-plugin';
import { remarkHeadingIds } from '@/lib/mdx/remark-heading-ids';
import { mdxComponents } from './mdx-components';

type MdxContentProps = {
  source: string;
  /** Set on a glossary term page so its own term is never linked to itself. */
  excludeGlossarySlug?: string;
};

/**
 * Renders an MDX body with heading ids and the glossary cross-link plugin.
 *
 * `blockJS: false` is required because the authoring contract allows JSX array
 * props such as `items={['…']}`; `blockDangerousJS` still strips function calls
 * and other executable expressions, and imports/exports are removed by
 * `next-mdx-remote`.
 */
export async function MdxContent({ source, excludeGlossarySlug }: MdxContentProps) {
  const terms = getGlossaryTermsForLinking();

  return (
    <MDXRemote
      source={source}
      components={mdxComponents}
      options={{
        blockJS: false,
        blockDangerousJS: true,
        mdxOptions: {
          remarkPlugins: [
            remarkHeadingIds,
            [glossaryPlugin, { terms, excludeSlug: excludeGlossarySlug }],
          ],
        },
      }}
    />
  );
}