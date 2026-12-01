import type { ContentRef } from '@/lib/content';
import { strings } from '@/lib/strings';
import { ArticleCard } from '@/components/ui/article-card';

type RelatedContentProps = {
  refs: readonly ContentRef[];
  title?: string;
  headingId?: string;
};

/** Explicitly authored related content. Backlinks are computed in M2-06. */
export function RelatedContent({ refs, title, headingId = 'related-heading' }: RelatedContentProps) {
  if (refs.length === 0) return null;

  return (
    <section className="related" aria-labelledby={headingId}>
      <h2 id={headingId} className="text-h3 text-text">
        {title ?? strings.article.related}
      </h2>
      <ul className="card-grid">
        {refs.map((ref) => (
          <li key={ref.id}>
            <ArticleCard article={ref} />
          </li>
        ))}
      </ul>
    </section>
  );
}