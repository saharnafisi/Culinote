import { strings } from '@/lib/strings';

type KeyTakeawaysProps = {
  items: readonly string[];
  title?: string;
};

/** Summary list required at the end of every article (authoring contract). */
export function KeyTakeaways({ items, title }: KeyTakeawaysProps) {
  return (
    <section className="key-takeaways" aria-label={title ?? strings.mdx.summary}>
      <h2 className="key-takeaways-title">{title ?? strings.mdx.summary}</h2>
      <ul>
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}