import type { JsonLdData } from '@/lib/json-ld';

type JsonLdProps = {
  data: JsonLdData;
};

/**
 * Structured-data script (`docs/07-quality-seo-a11y.md` §3).
 *
 * A JSON-LD block has to be raw script content, so this is the one sanctioned
 * use of `dangerouslySetInnerHTML` outside the MDX renderer (alongside the
 * pre-paint theme bootstrap). `JSON.stringify` handles escaping and every `<`
 * is replaced with its unicode escape so authored text can never close the
 * script element early. See D-17 in `docs/02-architecture.md`.
 */
export function JsonLd({ data }: JsonLdProps) {
  const json = JSON.stringify(data).replace(/</g, '\\u003c');

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
