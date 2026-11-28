import { strings } from './strings';

export type NavItem = {
  readonly href: string;
  readonly label: string;
};

/**
 * Navigation sources for the current milestone.
 *
 * M1-08 (`src/lib/sections.ts`) will become the single source for pillar
 * routes; until then these lists keep the shell free of hard-coded labels.
 */
export const pillarNav: readonly NavItem[] = [
  { href: '/fundamentals', label: strings.pillars.fundamentals },
  { href: '/techniques', label: strings.pillars.techniques },
  { href: '/methods', label: strings.pillars.methods },
  { href: '/ingredients', label: strings.pillars.ingredients },
  { href: '/science', label: strings.pillars.science },
  { href: '/tips', label: strings.pillars.tips },
];

export const primaryNav: readonly NavItem[] = [
  { href: '/recipes', label: strings.nav.recipes },
  { href: '/glossary', label: strings.nav.glossary },
  { href: '/about', label: strings.nav.about },
];

export const libraryNav: readonly NavItem[] = [
  { href: '/recipes', label: strings.nav.recipes },
  { href: '/glossary', label: strings.nav.glossary },
  { href: '/search', label: strings.nav.search },
];

export const infoNav: readonly NavItem[] = [
  { href: '/about', label: strings.nav.about },
  { href: '/contact', label: strings.footer.contact },
  { href: '/privacy', label: strings.footer.privacy },
];
