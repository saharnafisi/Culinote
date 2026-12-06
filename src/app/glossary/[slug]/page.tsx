import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RelatedContent } from '@/components/layout/related-content';
import { MdxContent } from '@/components/mdx/mdx-content';
import { JsonLd } from '@/components/seo/json-ld';
import { Container } from '@/components/ui/container';
import { getContent } from '@/lib/content';
import { breadcrumbJsonLd, definedTermJsonLd, homeBreadcrumb } from '@/lib/json-ld';
import { createMetadata, glossaryTermTitle } from '@/lib/seo';
import { strings } from '@/lib/strings';

export const dynamicParams = false;

export function generateStaticParams() {
  return getContent().glossary.map((term) => ({ slug: term.slug }));
}

type GlossaryTermPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: GlossaryTermPageProps): Promise<Metadata> {
  const { slug } = await params;
  const term = getContent().getGlossaryTerm(slug);
  if (!term) return {};
  return createMetadata({
    title: glossaryTermTitle(term.term),
    description: term.definition,
    path: term.href,
  });
}

export default async function GlossaryTermPage({ params }: GlossaryTermPageProps) {
  const { slug } = await params;
  const term = getContent().getGlossaryTerm(slug);
  if (!term) notFound();

  return (
    <>
      <JsonLd data={definedTermJsonLd(term)} />
      <JsonLd
        data={breadcrumbJsonLd([
          homeBreadcrumb,
          { name: strings.nav.glossary, href: '/glossary' },
          { name: term.term, href: term.href },
        ])}
      />
      <Container className="py-12 lg:py-16">
        <article className="glossary-term-page">
        <header className="article-header">
          <p className="page-header-eyebrow">{strings.nav.glossary}</p>
          <h1 className="text-h1 text-text">{term.term}</h1>
          {term.aliases.length > 0 ? (
            <p className="glossary-aliases">
              {term.aliases.join(strings.glossary.aliasSeparator)}
            </p>
          ) : null}
        </header>

        <p className="glossary-definition glossary-definition-lead">{term.definition}</p>

        {term.body ? (
          <div className="prose mt-8">
            <MdxContent source={term.body} excludeGlossarySlug={term.slug} />
          </div>
        ) : null}

        <RelatedContent
          refs={term.seeAlsoRefs}
          title={strings.glossary.seeAlso}
          headingId="see-also-heading"
        />
        <RelatedContent
          refs={term.relatedRefs}
          title={strings.glossary.related}
          headingId="glossary-related-heading"
        />
        </article>
      </Container>
    </>
  );
}