import { toPersianDigits } from '@/lib/numerals';
import type { RecipeRecord } from '@/lib/content';
import { strings } from '@/lib/strings';
import { ArticleCard } from './article-card';

type RecipeCardProps = {
  recipe: RecipeRecord;
};

/** Listing card for a recipe, with category and total time. */
export function RecipeCard({ recipe }: RecipeCardProps) {
  return (
    <div className="recipe-card">
      <ArticleCard
        article={{
          id: recipe.id,
          kind: 'recipe',
          title: recipe.title,
          href: recipe.href,
          summary: recipe.summary,
          section: 'recipes',
        }}
      />
      <p className="recipe-card-meta">
        <span>{strings.category[recipe.category]}</span>
        <span>
          {toPersianDigits(recipe.totalMinutes)} {strings.recipe.minutesSuffix}
        </span>
      </p>
    </div>
  );
}