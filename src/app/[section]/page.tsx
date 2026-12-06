import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/seo/json-ld';
import { ArticleCard } from '@/components/ui/article-card';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { getContent } from '@/lib/content';
import { breadcrumbJsonLd, homeBreadcrumb } from '@/lib/json-ld';
import { SECTION_IDS, getSection, isSectionId } from '@/lib/sections';
import { createMetadata, siteTitle } from '@/lib/seo';
import { strings } from '@/lib/strings';

export const dynamicParams = false;

export function generateStaticParams() {
  return SECTION_IDS.map((section) => ({ section }));
}

type SectionPageProps = {
  params: Promise<{ section: string }>;
};

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
  const { section } = await params;
  if (!isSectionId(section)) return {};
  const config = getSection(section);
  return createMetadata({
    title: siteTitle(config.label),
    description: config.description,
    path: config.route,
  });
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = await params;
  if (!isSectionId(section)) notFound();

  const config = getSection(section);
  const articles = getContent().getArticlesBySection(section);

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          homeBreadcrumb,
          { name: config.label, href: config.route },
        ])}
      />
      <Container className="py-12 lg:py-16">
        <PageHeader title={config.label} description={config.description} />
        <section className="mt-10" aria-label={strings.listing.articlesHeading}>
          {articles.length === 0 ? (
            <EmptyState message={strings.listing.emptySection} />
          ) : (
            <ul className="card-grid">
              {articles.map((article) => (
                <li key={article.id}>
                  <ArticleCard article={article} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </Container>
    </>
  );
}