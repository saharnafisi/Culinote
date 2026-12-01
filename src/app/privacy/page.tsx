import type { Metadata } from 'next';
import { StaticPage } from '@/components/layout/static-page';
import { getContent } from '@/lib/content';

export function generateMetadata(): Metadata {
  const page = getContent().getPage('privacy');
  return page ? { title: page.title, description: page.seo?.description ?? page.summary } : {};
}

export default function PrivacyPage() {
  return <StaticPage slug="privacy" />;
}