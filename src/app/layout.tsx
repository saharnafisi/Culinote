import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { JsonLd } from '@/components/seo/json-ld';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { notoNaskhArabic, vazirmatn } from '@/lib/fonts';
import { websiteJsonLd } from '@/lib/json-ld';
import { HOME_TITLE } from '@/lib/seo';
import { siteOrigin } from '@/lib/site';
import { strings } from '@/lib/strings';
import { themeInitScript } from '@/lib/theme-script';
import '@/styles/globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  // Route-level metadata composes the documented title pattern; no template is
  // applied here because recipes and glossary terms use different suffixes.
  title: HOME_TITLE,
  description: strings.site.description,
  applicationName: strings.site.name,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FBF7F1' },
    { media: '(prefers-color-scheme: dark)', color: '#15100D' },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${vazirmatn.variable} ${notoNaskhArabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/*
          The single sanctioned inline script (docs/04-design-system.md §9):
          it must run before first paint so dark mode never flashes. See the
          exception recorded in docs/09-engineering-standards.md §15.
        */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <JsonLd data={websiteJsonLd()} />
      </head>
      <body className="flex min-h-dvh flex-col bg-bg text-text">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:text-small focus:text-accent focus:shadow-overlay"
        >
          {strings.a11y.skipToContent}
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
