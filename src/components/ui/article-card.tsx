import Link from 'next/link';
import type { ContentRef } from '@/lib/content';

type ArticleCardProps = {
  article: ContentRef;
};

/** Compact listing card shared by section, recipe, glossary, and related lists. */
export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <article className="card">
      <Link href={article.href} className="card-link">
        <h3 className="card-title">{article.title}</h3>
        {article.summary ? <p className="card-summary">{article.summary}</p> : null}
      </Link>
    </article>
  );
}