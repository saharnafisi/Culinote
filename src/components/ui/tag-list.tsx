import { strings } from '@/lib/strings';

type TagListProps = {
  tags: readonly string[];
};

/**
 * Non-link tag pills. `/tags` does not ship in M1, so tags are displayed but
 * never linked (docs/10-implementation-plan.md §1).
 */
export function TagList({ tags }: TagListProps) {
  if (tags.length === 0) return null;

  return (
    <ul className="tag-list" aria-label={strings.article.tags}>
      {tags.map((tag) => (
        <li key={tag} className="tag-pill">
          {tag}
        </li>
      ))}
    </ul>
  );
}