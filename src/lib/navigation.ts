import { sections } from './sections';
import { strings } from './strings';

export type NavItem = {
  readonly href: string;
  readonly label: string;
};

/**
 * Navigation sources for the current milestone.
 *
 * Pillar routes derive from `src/lib/sections.ts` (M1-08); the remaining lists
 * keep the shell free of hard-coded labels.
 */
export const pillarNav: readonly NavItem[] = sections.map((section) => ({
  href: section.route,
  label: section.label,
}));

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
