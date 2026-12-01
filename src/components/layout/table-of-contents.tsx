import type { TocEntry } from '@/lib/toc';
import { strings } from '@/lib/strings';

type TableOfContentsProps = {
  entries: readonly TocEntry[];
};

/**
 * Sticky table of contents (lg+). Server-rendered anchors; scroll-spy and
 * heading focus arrive in M3-01.
 */
export function TableOfContents({ entries }: TableOfContentsProps) {
  if (entries.length === 0) return null;

  return (
    <nav aria-label={strings.a11y.tableOfContents} className="toc">
      <h2 className="toc-title">{strings.article.tableOfContents}</h2>
      <ol className="toc-list">
        {entries.map((entry) => (
          <li key={entry.id} className={entry.depth === 3 ? 'toc-item toc-item-nested' : 'toc-item'}>
            <a href={`#${entry.id}`}>{entry.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}