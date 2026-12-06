import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleHeader } from '@/components/layout/article-header';
import { PrevNext } from '@/components/layout/prev-next';
import { References } from '@/components/layout/references';
import { RelatedContent } from '@/components/layout/related-content';
import { TableOfContents } from '@/components/layout/table-of-contents';
import { MdxContent } from '@/components/mdx/mdx-content';
import { JsonLd } from '@/components/seo/json-ld';
import { Container } from '@/components/ui/container';
import { getContent } from '@/lib/content';
import { articleJsonLd, breadcrumbJsonLd, homeBreadcrumb } from '@/lib/json-ld';
import { getSection, isSectionId } from '@/lib/sections';
import { createMetadata, siteTitle } from '@/lib/seo';

export const dynamicParams = false;

export function generateStaticParams() {
  return getContent().articles.map((article) => ({
    section: article.section,
    slug: article.slug,
  }));
}

type ArticlePageProps = {
  params: Promise<{ section: string; slug: string }>;
};

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { section, slug } = await params;
  if (!isSectionId(section)) return {};
  const article = getContent().getArticle(section, slug);
  if (!article) return {};
  return createMetadata({
    title: siteTitle(article.seo?.title ?? article.title),
    description: article.seo?.description ?? article.summary,
    path: article.href,
    type: 'article',
    publishedTime: article.publishedAt,
    ...(article.updatedAt ? { modifiedTime: article.updatedAt } : {}),
    tags: article.tags,
  });
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { section, slug } = await params;
  if (!isSectionId(section)) notFound();

  const article = getContent().getArticle(section, slug);
  if (!article) notFound();

  const sectionConfig = getSection(article.section);

  return (
    <>
      <JsonLd data={articleJsonLd(article)} />
      <JsonLd
        data={breadcrumbJsonLd([
          homeBreadcrumb,
          { name: sectionConfig.label, href: sectionConfig.route },
          { name: article.title, href: article.href },
        ])}
      />
      <Container className="py-12 lg:py-16">
        <div className="article-layout">
          <article className="article-main">
            <ArticleHeader article={article} />
            <div className="prose mt-8">
              <MdxContent source={article.body} />
            </div>
            <References references={article.references} />
            <RelatedContent refs={article.relatedRefs} />
            <PrevNext previous={article.previous} next={article.next} />
          </article>
          <aside className="article-sidebar">
            <TableOfContents entries={article.toc} />
          </aside>
        </div>
      </Container>
    </>
  );
}