import type { ArticleRecord } from '@/lib/content';
import { formatJalaliDate } from '@/lib/dates';
import { toPersianDigits } from '@/lib/numerals';
import { strings } from '@/lib/strings';
import { LevelBadge } from '@/components/ui/level-badge';
import { TagList } from '@/components/ui/tag-list';

type ArticleHeaderProps = {
  article: ArticleRecord;
};

/** Title block for an article: level, summary, dates, reading time, tags. */
export function ArticleHeader({ article }: ArticleHeaderProps) {
  return (
    <header className="article-header">
      <div className="article-header-top">
        <LevelBadge level={article.level} />
        <span className="article-reading-time">
          {toPersianDigits(article.readingMinutes)} {strings.article.readingTimeSuffix}
        </span>
      </div>
      <h1 className="text-h1 text-text">{article.title}</h1>
      <p className="article-summary">{article.summary}</p>
      <div className="article-meta">
        <time dateTime={article.publishedAt}>
          {strings.article.published}: {formatJalaliDate(article.publishedAt)}
        </time>
        {article.updatedAt ? (
          <time dateTime={article.updatedAt}>
            {strings.article.updated}: {formatJalaliDate(article.updatedAt)}
          </time>
        ) : null}
      </div>
      <TagList tags={article.tags} />
    </header>
  );
}