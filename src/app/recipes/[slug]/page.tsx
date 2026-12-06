import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { LevelBadge } from '@/components/ui/level-badge';
import { TagList } from '@/components/ui/tag-list';
import { Container } from '@/components/ui/container';
import { IngredientTable } from '@/components/mdx/ingredient-table';
import { MdxContent } from '@/components/mdx/mdx-content';
import { References } from '@/components/layout/references';
import { RelatedContent } from '@/components/layout/related-content';
import { JsonLd } from '@/components/seo/json-ld';
import { getContent } from '@/lib/content';
import { breadcrumbJsonLd, homeBreadcrumb, recipeJsonLd } from '@/lib/json-ld';
import { toPersianDigits } from '@/lib/numerals';
import { createMetadata, recipeTitle } from '@/lib/seo';
import { strings } from '@/lib/strings';

export const dynamicParams = false;

export function generateStaticParams() {
  return getContent().recipes.map((recipe) => ({ slug: recipe.slug }));
}

type RecipePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: RecipePageProps): Promise<Metadata> {
  const { slug } = await params;
  const recipe = getContent().getRecipe(slug);
  if (!recipe) return {};
  return createMetadata({
    title: recipeTitle(recipe.seo?.title ?? recipe.title),
    description: recipe.seo?.description ?? recipe.summary,
    path: recipe.href,
  });
}

function minutes(value: number): string {
  return `${toPersianDigits(value)} ${strings.recipe.minutesSuffix}`;
}

export default async function RecipePage({ params }: RecipePageProps) {
  const { slug } = await params;
  const recipe = getContent().getRecipe(slug);
  if (!recipe) notFound();

  return (
    <>
      <JsonLd data={recipeJsonLd(recipe)} />
      <JsonLd
        data={breadcrumbJsonLd([
          homeBreadcrumb,
          { name: strings.nav.recipes, href: '/recipes' },
          { name: recipe.title, href: recipe.href },
        ])}
      />
      <Container className="py-12 lg:py-16">
        <article className="recipe">
        <header className="article-header">
          <div className="article-header-top">
            <LevelBadge level={recipe.difficulty} />
            <span className="recipe-category">{strings.category[recipe.category]}</span>
          </div>
          <h1 className="text-h1 text-text">{recipe.title}</h1>
          <p className="article-summary">{recipe.summary}</p>
          <dl className="recipe-meta">
            <div>
              <dt>{strings.recipe.serves}</dt>
              <dd>{recipe.serves}</dd>
            </div>
            <div>
              <dt>{strings.recipe.prepTime}</dt>
              <dd>{minutes(recipe.prepMinutes)}</dd>
            </div>
            <div>
              <dt>{strings.recipe.cookTime}</dt>
              <dd>{minutes(recipe.cookMinutes)}</dd>
            </div>
            <div>
              <dt>{strings.recipe.totalTime}</dt>
              <dd>{minutes(recipe.totalMinutes)}</dd>
            </div>
            {recipe.cuisine ? (
              <div>
                <dt>{strings.recipe.cuisine}</dt>
                <dd>{recipe.cuisine}</dd>
              </div>
            ) : null}
          </dl>
          <TagList tags={recipe.tags} />
        </header>

        {recipe.equipment.length > 0 ? (
          <section className="recipe-section" aria-labelledby="equipment-heading">
            <h2 id="equipment-heading" className="text-h3 text-text">
              {strings.recipe.equipment}
            </h2>
            <ul className="bullet-list">
              {recipe.equipment.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="recipe-section" aria-labelledby="ingredients-heading">
          <h2 id="ingredients-heading" className="text-h3 text-text">
            {strings.recipe.ingredients}
          </h2>
          <IngredientTable groups={recipe.ingredients} />
        </section>

        <section className="recipe-section" aria-labelledby="steps-heading">
          <h2 id="steps-heading" className="text-h3 text-text">
            {strings.recipe.steps}
          </h2>
          <ol className="recipe-steps">
            {recipe.steps.map((step, index) => (
              <li key={index}>
                {step.title ? <p className="step-title">{step.title}</p> : null}
                <p>{step.text}</p>
                {step.minutes ? <p className="step-timer">{minutes(step.minutes)}</p> : null}
              </li>
            ))}
          </ol>
        </section>

        <div className="prose mt-8">
          <MdxContent source={recipe.body} />
        </div>

        {recipe.tips.length > 0 ? (
          <section className="recipe-section recipe-tips" aria-labelledby="tips-heading">
            <h2 id="tips-heading" className="text-h3 text-text">
              {strings.recipe.tips}
            </h2>
            <ul className="bullet-list">
              {recipe.tips.map((tip, index) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </section>
        ) : null}

        <RelatedContent
          refs={recipe.techniqueRefs}
          title={strings.recipe.techniques}
          headingId="techniques-heading"
        />
        <References references={recipe.references} />
        </article>
      </Container>
    </>
  );
}