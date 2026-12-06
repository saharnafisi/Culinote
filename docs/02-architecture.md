# 02 · Architecture

## 1. Rendering model

Pure static site generation. `output: 'export'` in `next.config.ts` produces `out/` containing HTML, CSS, JS, and assets. There is no runtime server, no database, and no request-time logic.

Consequences that shape every decision:

- All routes are enumerated at build time via `generateStaticParams`.
- Route handlers (RSS, sitemap) must declare `export const dynamic = 'force-static'`.
- `images.unoptimized: true` — images are optimized by a build script instead.
- Interactive features (search, theme, TOC highlighting) run client-side over pre-built data.
- No cookies, headers, or middleware may be used in server components.

## 2. Stack

| Layer | Choice | Rationale |
|---|---|---|
| Framework | Next.js (App Router) | Static export with a mature MDX story and the ecosystem an AI agent is most reliable at |
| Language | TypeScript, `strict: true` | Content schemas must be typed end to end |
| Styling | Tailwind CSS v4 (CSS-first config) | Logical properties support RTL natively; no build config file sprawl |
| Content | MDX in `content/`, parsed with `gray-matter` + `next-mdx-remote/rsc` | Keeps content out of the route tree; supports the component set the science content needs |
| Validation | Zod | Front matter errors must fail the build with a readable message |
| Typography | Vazirmatn (OFL), self-hosted via `next/font/local` | Reliable Persian rendering, no runtime font CDN |
| Search | MiniSearch + build-time JSON index | Pagefind has no Persian stemmer; Persian morphology and ZWNJ hurt its recall badly |
| CMS | Sveltia CMS | Maintained, browser-only, static-hostable, first-class RTL UI, single-editor PAT login |
| Testing | Vitest + Playwright | Unit coverage for Persian text logic; smoke coverage for routing and RTL |

Rejected options are recorded in the decision log (§8).

## 3. Data flow

```
content/**/*.mdx
      │
      ├─ gray-matter ──► front matter
      │                      │
      │                      └─ Zod schema ──► build fails on invalid content
      │
      └─ MDX body ──► remark/rehype pipeline
                            ├─ glossary cross-link plugin
                            ├─ heading ids + table of contents
                            └─ MDX component mapping

      ┌───────────────────────┴───────────────────────┐
      ▼                                               ▼
src/lib/content.ts                            scripts/build-search-index.ts
(indexed collections, typed accessors)                 │
      │                                                ▼
      ▼                                      public/search-index.json
src/app/**  ── generateStaticParams ──► static routes
      │                                                │
      └──────────────► out/  ◄──────────────────────────┘
                    static export
```

Nothing is fetched at runtime except the search index, and only on `/search`.

## 4. Routing table

| Path | File | Source |
|---|---|---|
| `/` | `app/page.tsx` | derived from all collections |
| `/fundamentals` … `/science` … `/tips` | `app/[section]/page.tsx` | pillar landing, from section config |
| `/<section>/<slug>` | `app/[section]/[slug]/page.tsx` | article MDX |
| `/recipes` | `app/recipes/page.tsx` | recipe collection |
| `/recipes/<slug>` | `app/recipes/[slug]/page.tsx` | recipe MDX |
| `/glossary` | `app/glossary/page.tsx` | glossary index, grouped by letter |
| `/glossary/<slug>` | `app/glossary/[slug]/page.tsx` | glossary term MDX |
| `/paths` | `app/paths/page.tsx` | learning path list |
| `/paths/<slug>` | `app/paths/[slug]/page.tsx` | path definition + ordered lessons |
| `/tags` | `app/tags/page.tsx` | tag cloud from content |
| `/tags/<tag>` | `app/tags/[tag]/page.tsx` | articles carrying the tag |
| `/search` | `app/search/page.tsx` | client-side MiniSearch over the index |
| `/about`, `/contact`, … | `app/<page>/page.tsx` | `content/pages/*.mdx` |
| `/sitemap.xml` | `app/sitemap.ts` | all routes |
| `/robots.txt` | `app/robots.ts` | static rules |
| `/feed.xml` | `app/feed.xml/route.ts` | articles, newest first |
| `*` | `app/not-found.tsx` | search + pillar links |

**Section→route coupling:** sections are defined once in `src/lib/sections.ts` (id, Persian label, description, order, route). A section's landing page under `/recipes` is special-cased because recipes use a different schema. Adding a pillar must mean editing only this config plus adding content.

**Route precedence:** `[section]` must only enumerate the six pillars. Every other top-level segment (`recipes`, `glossary`, `paths`, `tags`, `search`, `about`) is a static route, which Next.js resolves before the dynamic segment. Do not add a pillar whose id collides with a static segment, and do not let `[section]` fall back to "any slug" — unknown sections must 404 at build time.

## 5. Content pipeline

1. **Discovery** — walk `content/<collection>/` recursively for `.mdx`.
2. **Parse** — `gray-matter` splits front matter from body.
3. **Validate** — Zod schema per collection. On failure, throw with `file path → field → reason`. The build stops.
4. **Normalize references** — `related` and `steps` entries resolve to `collection/slug` ids; unresolved ids fail the build.
5. **Derive** — reading time from body word count, table of contents from headings, plain-text excerpt for search and meta descriptions.
6. **Render** — `next-mdx-remote/rsc` with the remark/rehype plugin chain and the component map.

Content is cached in-memory per build. Any file inside `content/` may be used as a `generateStaticParams` input.

## 6. Search pipeline

- `scripts/build-search-index.ts` walks all collections and emits `public/search-index.json` with one record per document:
  `{ id, title, summary, section, tags, level, url, body }`.
- `body` is plain text with Persian normalization applied, ZWNJ removed, and markdown stripped.
- The client normalizes the query with the **same** function and searches title-weighted fields.
- MiniSearch is configured for prefix matching and light fuzziness.
- The index is fetched lazily on `/search` only.
- The index must be rebuilt whenever content changes — wired into `npm run build` as a pre-step.

## 7. Build and deploy

- `npm run build` = rebuild index → `next build` → `out/`.
- A GitHub Actions workflow installs, builds, and uploads `out/` as a deployment artifact. Publish targets are intentionally absent; adding Cloudflare Pages, Netlify, or GitHub Pages is a deploy step, not a code change.
- Environment variables:
  - `NEXT_PUBLIC_SITE_URL` — absolute site origin, used for canonical URLs, sitemap, RSS.
  - `NEXT_PUBLIC_BASE_PATH` — optional subpath prefix (empty for root hosting).
- `.env.example` documents both; `.env.local` is git-ignored.

## 8. Decision log

| ID | Decision | Rationale | Status |
|---|---|---|---|
| D-01 | Fully static export, no server | Content site; hosting freedom and near-zero cost | Accepted |
| D-02 | MDX rather than plain Markdown | Science content needs callouts, step lists, tables, figures | Accepted |
| D-03 | Plain loader (`gray-matter` + `next-mdx-remote/rsc`) rather than Velite/Contentlayer | Fewer moving parts; the schema is small enough to own directly | Accepted |
| D-04 | MiniSearch rather than Pagefind | Pagefind lacks a Persian stemmer; ZWNJ and morphology break its recall | Accepted |
| D-05 | Sveltia CMS rather than Decap/Pages/Tina/Keystatic | Only actively maintained option that is static, RTL-capable, and needs no server; Keystatic is incompatible with `output: export` | Accepted |
| D-06 | English transliterated slugs, stored in front matter | Stable, shareable URLs; avoids percent-encoding and slug drift when titles change | Accepted |
| D-07 | Persian-only, no i18n framework | Halves routing and CMS complexity; structure stays translatable later | Accepted |
| D-08 | No comments, newsletter, or progress tracking | Not requested; each would add a third-party dependency | Accepted |
| D-09 | Static OG images only | `next/og`/satori cannot shape Arabic script, so generated Persian OG text renders disconnected | Accepted |
| D-10 | Logical CSS properties for all direction-sensitive styles | Makes RTL the default rather than a patch layer | Accepted |
| D-11 | No Tailwind `left/right` utilities anywhere | Enforced by review; prevents mirrored-layout bugs | Accepted |
| D-12 | Noto Naskh Arabic as the display family | Gandom is discontinued/archived (2022); Noto Naskh is OFL and maintained, and covers the two display weights | Accepted |
| D-13 | One inline pre-paint theme script in the root layout | Required for no-flash dark mode; a blocking external script would add a render-blocking request | Accepted |
| D-14 | Glossary links are injected by a **remark** plugin that rewrites matching text nodes into `<GlossaryTerm>` JSX nodes rendered through the MDX component map; `MDXRemote` runs with `blockJS: false` and `blockDangerousJS: true` | A remark text-node rewrite preserves the original characters and never touches headings, links, code, or props; array props such as `items={['…']}` in the authoring contract need JSX attribute expressions, while `blockDangerousJS` still strips calls and evaluation | Accepted |
| D-15 | Component tests render with `react-dom/server`'s `renderToStaticMarkup` in the Node Vitest environment instead of jsdom + Testing Library | The components are presentational and server-rendered in the export; static markup assertions need no DOM emulation and keep the test suite fast | Accepted |
| D-16 | `npm run build` runs `scripts/flatten-rsc-segments.mjs` after `next build` | Next 16.4.6's exporter joins the per-segment payload path with `path.join`, so on Windows `/about/__PAGE__` becomes the nested `out/about/__next.about/__PAGE__.txt` while the client requests the dotted `__next.about.__PAGE__.txt`; the step rewrites the flat name and is a no-op on POSIX, so Windows previews match the deployed output | Accepted |
| D-17 | `src/components/seo/json-ld.tsx` is the only `dangerouslySetInnerHTML` use outside the MDX renderer | Structured data must be a `<script type="application/ld+json">`; React offers no other way to emit a JSON script. The component serializes validated data and escapes `<` so content cannot close the tag. The pre-paint theme bootstrap remains the other sanctioned exception | Accepted |
| D-18 | `public/search-index.json` stores plain records, not a serialized MiniSearch index | The client builds MiniSearch in memory from the same records the builder validates, so index options and normalization stay in `src/lib/search.ts` and can change without invalidating a serialized binary-shaped payload. The cost is one small in-memory build on `/search` only | Accepted |

## 9. Known limitations

- No server-side search, personalization, or form handling.
- Search quality depends on the build-time index being current.
- Preview deploys require the host's own integration (not included).
- The CMS body editor writes raw MDX; authors must follow the component reference in `docs/03-content-model.md`.
- Large future content sets (thousands of documents) will slow the build and the git-based CMS.
