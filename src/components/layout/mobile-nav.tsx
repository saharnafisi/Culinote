'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CloseIcon, MenuIcon } from '@/components/ui/icons';
import { Container } from '@/components/ui/container';
import type { NavItem } from '@/lib/navigation';
import { strings } from '@/lib/strings';

type MobileNavProps = {
  pillars: readonly NavItem[];
  primary: readonly NavItem[];
};

/** Small-screen navigation panel. Closes on route change and on Escape. */
export function MobileNav({ pillars, primary }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onPopState = () => setOpen(false);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const linkClass =
    'flex min-h-11 items-center rounded-sm px-3 text-body text-text transition-colors hover:bg-accent-soft hover:text-accent';

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? strings.a11y.closeMenu : strings.a11y.openMenu}
        onClick={() => setOpen((value) => !value)}
        className="icon-button"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {open ? (
        <div
          id="mobile-nav"
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-border bg-surface shadow-overlay"
        >
          <Container className="py-4">
            <nav aria-label={strings.a11y.mainNavigation}>
              <ul className="flex flex-col gap-0.5">
                <li>
                  <Link href="/" onClick={() => setOpen(false)} className={linkClass}>
                    {strings.nav.home}
                  </Link>
                </li>
                <li className="mt-2 px-3 pb-1 text-caption font-medium text-text-muted">
                  {strings.nav.sections}
                </li>
                {pillars.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => setOpen(false)} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li className="mt-2 px-3 pb-1 text-caption font-medium text-text-muted">
                  {strings.footer.library}
                </li>
                {primary.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} onClick={() => setOpen(false)} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/search" onClick={() => setOpen(false)} className={linkClass}>
                    {strings.nav.search}
                  </Link>
                </li>
              </ul>
            </nav>
          </Container>
        </div>
      ) : null}
    </div>
  );
}
