import type { Reference } from '@/lib/schemas';
import { toPersianDigits } from '@/lib/numerals';
import { strings } from '@/lib/strings';

type ReferencesProps = {
  references: readonly Reference[];
};

/** Ordered reference list. External URLs render LTR and are labelled. */
export function References({ references }: ReferencesProps) {
  if (references.length === 0) return null;

  return (
    <section className="references" aria-labelledby="references-heading">
      <h2 id="references-heading" className="text-h3 text-text">
        {strings.article.references}
      </h2>
      <ol className="references-list">
        {references.map((reference, index) => (
          <li key={index}>
            <span className="reference-title">{reference.title}</span>
            {reference.author ? (
              <span className="reference-author">
                {strings.article.referenceAuthorPrefix}
                {reference.author}
              </span>
            ) : null}
            {reference.year ? (
              <span className="reference-year"> ({toPersianDigits(reference.year)})</span>
            ) : null}
            {reference.url ? (
              <a
                className="reference-url"
                href={reference.url}
                dir="ltr"
                lang="en"
                rel="noopener noreferrer"
              >
                {reference.url}
              </a>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  );
}