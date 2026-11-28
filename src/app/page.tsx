import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { SearchIcon } from '@/components/ui/icons';
import { pillarNav } from '@/lib/navigation';
import { strings } from '@/lib/strings';

/**
 * Temporary foundation home page (M1-04 acceptance).
 * M1-19 replaces it with the real hero, featured articles, and search entry.
 */
export default function HomePage() {
  return (
    <Container className="py-16 sm:py-20 lg:py-24">
      <section className="max-w-prose">
        <p className="text-small font-medium text-accent">{strings.site.tagline}</p>
        <h1 className="mt-3 text-display text-text">{strings.site.name}</h1>
        <p className="mt-4 text-body text-text-muted">{strings.site.description}</p>
        <div className="mt-8">
          <Link href="/search" className="button-primary">
            <SearchIcon className="size-4" />
            {strings.home.searchCta}
          </Link>
        </div>
      </section>

      <section className="mt-16 lg:mt-20" aria-labelledby="pillars-heading">
        <h2 id="pillars-heading" className="text-h2 text-text">
          {strings.home.sectionsHeading}
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pillarNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="group flex min-h-11 flex-col justify-between gap-8 rounded-md border border-border bg-surface p-5 transition-colors hover:border-accent hover:bg-accent-soft"
              >
                <span className="text-h3 font-semibold text-text transition-colors group-hover:text-accent">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </Container>
  );
}
