import type { Metadata } from 'next';
import { StaticPage } from '@/components/layout/static-page';
import { getContent } from '@/lib/content';
import { createMetadata, siteTitle } from '@/lib/seo';

export function generateMetadata(): Metadata {
  const page = getContent().getPage('privacy');
  return page
    ? createMetadata({
        title: siteTitle(page.title),
        description: page.seo?.description ?? page.summary,
        path: page.href,
      })
    : {};
}

export default function PrivacyPage() {
  return <StaticPage slug="privacy" />;
}