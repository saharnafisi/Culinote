import type { Metadata } from 'next';
import { JsonLd } from '@/components/seo/json-ld';
import { Container } from '@/components/ui/container';
import { EmptyState } from '@/components/ui/empty-state';
import { PageHeader } from '@/components/ui/page-header';
import { RecipeCard } from '@/components/ui/recipe-card';
import { getContent } from '@/lib/content';
import { breadcrumbJsonLd, homeBreadcrumb } from '@/lib/json-ld';
import { createMetadata } from '@/lib/seo';
import { strings } from '@/lib/strings';

export const metadata: Metadata = createMetadata({
  title: strings.seo.recipesTitle,
  description: strings.seo.recipesDescription,
  path: '/recipes',
});

export default function RecipesPage() {
  const recipes = getContent().recipes;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          homeBreadcrumb,
          { name: strings.nav.recipes, href: '/recipes' },
        ])}
      />
      <Container className="py-12 lg:py-16">
        <PageHeader title={strings.listing.recipesHeading} description={strings.site.tagline} />
        <section className="mt-10" aria-label={strings.listing.recipesHeading}>
          {recipes.length === 0 ? (
            <EmptyState message={strings.listing.emptyRecipes} />
          ) : (
            <ul className="card-grid">
              {recipes.map((recipe) => (
                <li key={recipe.id}>
                  <RecipeCard recipe={recipe} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </Container>
    </>
  );
}