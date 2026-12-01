import Link from 'next/link';
import type { ReactNode } from 'react';

type GlossaryTermProps = {
  /** Glossary document slug, injected by the remark plugin. */
  slug?: string;
  /** Matched source text, injected by the remark plugin. */
  term?: string;
  children?: ReactNode;
};

/**
 * Inline glossary link. The remark plugin injects this component around the
 * first occurrence of each glossary term or alias (M1-18); authors never type
 * it by hand. Tooltips and focus handling arrive in M2-10.
 */
export function GlossaryTerm({ slug, term, children }: GlossaryTermProps) {
  const label = children ?? term ?? slug ?? '';
  if (!slug) return <>{label}</>;

  return (
    <Link href={`/glossary/${slug}`} className="glossary-term">
      {label}
    </Link>
  );
}