import Link from 'next/link';
import { ArticleCard } from '@/components/ui/article-card';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { SearchIcon } from '@/components/ui/icons';
import { getContent } from '@/lib/content';
import { toPersianDigits } from '@/lib/numerals';
import { sections } from '@/lib/sections';
import { HOME_TITLE, createMetadata } from '@/lib/seo';
import { strings } from '@/lib/strings';

export const metadata = createMetadata({
  title: HOME_TITLE,
  description: strings.site.description,
  path: '/',
});

/** Newest first; content dates are ISO strings, so lexical order is chronological. */
function newestFirst<T extends { readonly publishedAt: string }>(items: readonly T[]): T[] {
  return [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

/**
 * Home (`docs/01-product-requirements.md` FR-1).
 *
 * Shows the six pillars, a featured selection, and the search entry. Featured
 * articles come from the authored `featured` flag; if none is flagged the
 * section becomes "latest articles" rather than mislabelling ordinary content.
 */
export default function HomePage() {
  const content = getContent();
  const featured = content.articles.filter((article) => article.featured);
  const highlights = (featured.length > 0 ? featured : newestFirst(content.articles)).slice(0, 3);
  const highlightsHeading =
    featured.length > 0 ? strings.home.featuredHeading : strings.home.latestHeading;

  return (
    <Container className="py-16 sm:py-20 lg:py-24">
      <section className="max-w-prose">
        <p className="text-small font-medium text-accent">{strings.site.tagline}</p>
        <h1 className="mt-3 text-display text-text">{strings.site.name}</h1>
        <p className="mt-4 text-body text-text-muted">{strings.site.description}</p>
        <div className="mt-8">
          <Link href="/search" className="button-primary">
            <SearchIcon className="size-4" />
            {strings.home.searchCta}
          </Link>
        </div>
      </section>

      <section className="mt-16 lg:mt-20" aria-labelledby="pillars-heading">
        <h2 id="pillars-heading" className="text-h2 text-text">
          {strings.home.sectionsHeading}
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => {
            const count = content.getArticlesBySection(section.id).length;
            return (
              <li key={section.id}>
                <Link
                  href={section.route}
                  className="group flex min-h-11 flex-col justify-between gap-6 rounded-md border border-border bg-surface p-5 transition-colors hover:border-accent hover:bg-accent-soft"
                >
                  <span className="text-h3 font-semibold text-text transition-colors group-hover:text-accent">
                    {section.label}
                  </span>
                  <span className="text-small text-text-muted">{section.description}</span>
                  <span className="text-caption text-text-muted">
                    {toPersianDigits(count)} {strings.home.articleCountSuffix}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mt-16 lg:mt-20" aria-labelledby="highlights-heading">
        <h2 id="highlights-heading" className="text-h2 text-text">
          {highlightsHeading}
        </h2>
        <p className="mt-3 max-w-prose text-body text-text-muted">{strings.home.featuredIntro}</p>
        {highlights.length === 0 ? (
          <div className="mt-6">
            <EmptyState message={strings.listing.emptySection} />
          </div>
        ) : (
          <ul className="card-grid mt-6">
            {highlights.map((article) => (
              <li key={article.id}>
                <ArticleCard article={article} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </Container>
  );
}
