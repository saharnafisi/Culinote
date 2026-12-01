import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { SearchIcon } from '@/components/ui/icons';
import { toPersianDigits } from '@/lib/numerals';
import { pillarNav } from '@/lib/navigation';
import { strings } from '@/lib/strings';

export default function NotFound() {
  return (
    <Container className="py-16 lg:py-24">
      <p className="text-small font-medium text-accent">{toPersianDigits(404)}</p>
      <h1 className="mt-3 text-h1 text-text">{strings.notFound.title}</h1>
      <p className="mt-4 max-w-prose text-body text-text-muted">{strings.notFound.description}</p>

      <div className="mt-8">
        <Link href="/search" className="button-primary">
          <SearchIcon className="size-4" />
          {strings.notFound.search}
        </Link>
      </div>

      <section className="mt-12" aria-labelledby="not-found-sections">
        <h2 id="not-found-sections" className="text-h3 text-text">
          {strings.home.sectionsHeading}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {pillarNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="flex min-h-11 items-center rounded-md border border-border bg-surface px-4 text-small text-text transition-colors hover:border-accent hover:text-accent"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-10">
        <Link href="/" className="text-small text-accent hover:text-accent-hover">
          {strings.notFound.home}
        </Link>
      </p>
    </Container>
  );
}