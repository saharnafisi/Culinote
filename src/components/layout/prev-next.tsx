import Link from 'next/link';
import type { ContentRef } from '@/lib/content';
import { ChevronRightIcon } from '@/components/ui/icons';
import { strings } from '@/lib/strings';

type PrevNextProps = {
  previous?: ContentRef;
  next?: ContentRef;
};

/** Previous/next within a section, flowing start → end. */
export function PrevNext({ previous, next }: PrevNextProps) {
  if (!previous && !next) return null;

  return (
    <nav aria-label={strings.a11y.pagination} className="prev-next">
      {previous ? (
        <Link href={previous.href} className="prev-next-link">
          <ChevronRightIcon className="size-4" />
          <span className="prev-next-text">
            <span className="prev-next-label">{strings.pagination.previous}</span>
            <span className="prev-next-title">{previous.title}</span>
          </span>
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={next.href} className="prev-next-link prev-next-next">
          <span className="prev-next-text">
            <span className="prev-next-label">{strings.pagination.next}</span>
            <span className="prev-next-title">{next.title}</span>
          </span>
          <ChevronRightIcon className="size-4 rtl:-scale-x-100" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
}