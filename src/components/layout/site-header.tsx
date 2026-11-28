import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { BrandMark, SearchIcon } from '@/components/ui/icons';
import { primaryNav, pillarNav } from '@/lib/navigation';
import { strings } from '@/lib/strings';
import { MobileNav } from './mobile-nav';
import { PillarMenu } from './pillar-menu';
import { ThemeToggle } from './theme-toggle';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={strings.a11y.logoHome}
          className="flex min-h-11 items-center gap-2.5 rounded-md"
        >
          <BrandMark className="size-8 text-accent" />
          <span className="font-display text-h3 font-semibold text-text">{strings.site.name}</span>
        </Link>

        <nav
          aria-label={strings.a11y.mainNavigation}
          className="hidden items-center gap-0.5 lg:flex"
        >
          <PillarMenu items={pillarNav} />
          {primaryNav.map((item) => (
            <Link key={item.href} href={item.href} className="nav-link">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <Link href="/search" aria-label={strings.nav.search} className="icon-button">
            <SearchIcon />
          </Link>
          <ThemeToggle />
          <MobileNav pillars={pillarNav} primary={primaryNav} />
        </div>
      </Container>
    </header>
  );
}
