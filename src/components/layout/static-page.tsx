import { notFound } from 'next/navigation';
import { MdxContent } from '@/components/mdx/mdx-content';
import { Container } from '@/components/ui/container';
import { PageHeader } from '@/components/ui/page-header';
import { getContent } from '@/lib/content';

type StaticPageProps = {
  /** Slug from `content/pages/<slug>.mdx`. */
  slug: string;
};

/** Shared renderer for about/contact/privacy; each route stays a thin shim. */
export async function StaticPage({ slug }: StaticPageProps) {
  const page = getContent().getPage(slug);
  if (!page) notFound();

  return (
    <Container className="py-12 lg:py-16">
      <PageHeader title={page.title} description={page.summary} />
      <div className="prose mt-8">
        <MdxContent source={page.body} />
      </div>
    </Container>
  );
}