import type { Metadata } from 'next';
import { StaticPage } from '@/components/layout/static-page';
import { getContent } from '@/lib/content';
import { createMetadata, siteTitle } from '@/lib/seo';

export function generateMetadata(): Metadata {
  const page = getContent().getPage('contact');
  return page
    ? createMetadata({
        title: siteTitle(page.title),
        description: page.seo?.description ?? page.summary,
        path: page.href,
      })
    : {};
}

export default function ContactPage() {
  return <StaticPage slug="contact" />;
}