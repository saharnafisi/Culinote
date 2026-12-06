import type { Metadata } from 'next';
import { SearchClient } from '@/components/search/search-client';
import { JsonLd } from '@/components/seo/json-ld';
import { Container } from '@/components/ui/container';
import { PageHeader } from '@/components/ui/page-header';
import { breadcrumbJsonLd, homeBreadcrumb } from '@/lib/json-ld';
import { SEARCH_TITLE, createMetadata } from '@/lib/seo';
import { strings } from '@/lib/strings';

export const metadata: Metadata = createMetadata({
  title: SEARCH_TITLE,
  description: strings.search.description,
  path: '/search',
});

export default function SearchPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          homeBreadcrumb,
          { name: strings.nav.search, href: '/search' },
        ])}
      />
      <Container className="py-12 lg:py-16">
        <PageHeader title={strings.search.heading} description={strings.search.description} />
        <SearchClient />
      </Container>
    </>
  );
}