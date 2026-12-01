import Link from 'next/link';
import { ChevronRightIcon } from '@/components/ui/icons';
import { strings } from '@/lib/strings';

export type BreadcrumbItem = {
  readonly label: string;
  readonly href?: string;
};

type BreadcrumbsProps = {
  items: readonly BreadcrumbItem[];
  className?: string;
};

/** Ordered trail that flows start → end; the final item is the current page. */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label={strings.a11y.breadcrumbs} className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-small text-text-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li
              key={`${item.href ?? 'current'}-${item.label}`}
              className="flex items-center gap-1.5"
            >
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="rounded-sm underline-offset-4 hover:text-accent hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className="text-text">
                  {item.label}
                </span>
              )}
              {!isLast ? (
                <ChevronRightIcon className="size-3 text-border rtl:-scale-x-100" />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
