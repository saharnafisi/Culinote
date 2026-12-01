import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { getGlossaryGroups } from '@/lib/glossary';
import { strings } from '@/lib/strings';

export const metadata: Metadata = {
  title: strings.glossary.indexTitle,
  description: strings.glossary.indexIntro,
};

export default function GlossaryPage() {
  const groups = getGlossaryGroups();

  return (
    <Container className="py-12 lg:py-16">
      <PageHeader title={strings.glossary.indexTitle} description={strings.glossary.indexIntro} />
      {groups.length === 0 ? (
        <div className="mt-10">
          <EmptyState message={strings.listing.emptyGlossary} />
        </div>
      ) : (
        <div className="glossary-index">
          {groups.map((group, groupIndex) => {
            const headingId = `letter-${groupIndex}`;
            return (
              <section key={group.letter} className="glossary-group" aria-labelledby={headingId}>
                <h2 id={headingId} className="glossary-letter">
                  {group.letter}
                </h2>
                <ul className="glossary-list">
                  {group.terms.map((term) => (
                    <li key={term.id} className="glossary-list-item">
                      <Link href={term.href} className="glossary-term-link">
                        {term.term}
                      </Link>
                      {term.aliases.length > 0 ? (
                        <span className="glossary-aliases">
                          {term.aliases.join(strings.glossary.aliasSeparator)}
                        </span>
                      ) : null}
                      <p className="glossary-definition">{term.definition}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </Container>
  );
}