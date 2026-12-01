import { strings } from './strings';

/**
 * The six content pillars, defined once.
 *
 * A section is the only place its id, Persian label, description, order, and
 * route are declared. Routes, navigation, and the section landing page read
 * from here; adding a pillar means editing this list and adding content.
 * `docs/02-architecture.md` §4 requires that `[section]` never falls back to
 * "any slug", so `SECTION_IDS` doubles as the `generateStaticParams` source.
 */
export const SECTION_IDS = [
  'fundamentals',
  'techniques',
  'methods',
  'ingredients',
  'science',
  'tips',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

export type Section = {
  readonly id: SectionId;
  readonly label: string;
  readonly description: string;
  readonly order: number;
  readonly route: `/${SectionId}`;
};

export const sections: readonly Section[] = SECTION_IDS.map((id, index) => ({
  id,
  label: strings.pillars[id],
  description: strings.sectionDescriptions[id],
  order: index + 1,
  route: `/${id}`,
}));

const sectionById = new Map<SectionId, Section>(sections.map((section) => [section.id, section]));

export function isSectionId(value: string): value is SectionId {
  return sectionById.has(value as SectionId);
}

export function getSection(id: SectionId): Section {
  const section = sectionById.get(id);
  if (!section) {
    throw new Error(`Unknown section "${id}".`);
  }
  return section;
}
