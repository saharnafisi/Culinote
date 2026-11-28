import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { formatJalaliYear } from '@/lib/dates';
import { infoNav, libraryNav, pillarNav, type NavItem } from '@/lib/navigation';
import { strings } from '@/lib/strings';

function FooterGroup({ title, items }: { title: string; items: readonly NavItem[] }) {
  return (
    <div>
      <h2 className="text-small font-semibold text-text">{title}</h2>
      <ul className="mt-3 space-y-1">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="inline-flex min-h-11 items-center text-small text-text-muted transition-colors hover:text-accent"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  const year = formatJalaliYear(new Date());

  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <Container className="py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-display text-h3 font-semibold text-text">{strings.site.name}</p>
            <p className="mt-2 max-w-xs text-small text-text-muted">{strings.site.description}</p>
          </div>
          <FooterGroup title={strings.footer.explore} items={pillarNav} />
          <FooterGroup title={strings.footer.library} items={libraryNav} />
          <FooterGroup title={strings.footer.info} items={infoNav} />
        </div>
        <div className="mt-10 border-t border-border pt-6 text-caption text-text-muted">
          <p>
            {strings.footer.rights} {year}
          </p>
        </div>
      </Container>
    </footer>
  );
}
