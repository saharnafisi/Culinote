# 07 · Quality, SEO, and Accessibility

## 1. Metadata per route

Every page emits a unique `<title>`, `description`, canonical URL, and Open Graph/Twitter tags. `metadataBase` comes from `NEXT_PUBLIC_SITE_URL`.

| Route | Title pattern | Description source |
|---|---|---|
| Home | `کولینوت — اصول و مبانی آشپزی` | fixed |
| Pillar | `<pillar> — کولینوت` | section config |
| Article | `<title> — کولینوت` | `seo.description` → `summary` |
| Recipe | `<title> — دستور کولینوت` | `seo.description` → `summary` |
| Glossary term | `<term> چیست؟ — واژه‌نامه کولینوت` | `definition` |
| Path | `<title> — مسیر یادگیری کولینوت` | `summary` |
| Tag | `مطالب با تگ <tag> — کولینوت` | generated |
| Search | `جستو‌جو — کولینوت` | fixed |

Rules:

- Titles ≤ 60 characters where possible; descriptions 120–160.
- `seo.title`/`seo.description` override generated values but must not be shorter than useful (≥ 30 / ≥ 80).
- Canonical is the absolute URL of the page, without query strings.
- `draft` documents produce no metadata because they produce no route.

## 2. Open Graph

- Static image only: `/images/og/default.jpg` at 1200×630, warm editorial styling, Persian text baked in with a font renderer that handles shaping (image editor, not code).
- Per-section variants are permitted; per-article generated images are **not** (see D-09).
- `og:locale` = `fa_IR`, `og:type` = `article` for articles, `website` otherwise.
- No dynamic OG route.

## 3. Structured data

JSON-LD injected via a single `<JsonLd>` component. All data comes from validated front matter; no hand-written literals.

| Page | Types |
|---|---|
| Site-wide (in layout) | `WebSite` with `potentialAction: SearchAction` → `/search?q={query}` |
| Article | `Article` (+ `author` = Organization `Culinote`, `datePublished`, `dateModified`, `inLanguage: "fa"`) |
| Recipe | `Recipe` with `recipeYield`, `prepTime`, `cookTime` (ISO 8601 `PT#M`), `recipeIngredient[]` (flattened from groups), `recipeInstructions` (`HowToStep[]`) |
| Glossary term | `DefinedTerm` inside a `DefinedTermSet` for `/glossary` |
| All non-home pages | `BreadcrumbList` |

Guidelines:

- Persian digits must be converted to Latin digits inside numeric JSON-LD fields (ISO durations, ratings). The structured-data layer converts; the visual layer does not.
- No `aggregateRating` or `review` (there are no reviews — inventing them violates policy and is penalised).
- Validate with the Rich Results Test before shipping Phase 5.

## 4. Sitemap, robots, RSS

- `sitemap.xml`: every published route, with `lastModified` from `updatedAt`/`publishedAt`. Drafts excluded. Section and tag pages included; `/search` excluded.
- `robots.txt`: allow all; disallow `/admin/`; reference the sitemap with the absolute URL.
- `feed.xml`: articles and recipes, newest first, 30 items, absolute URLs, Persian titles, `<language>fa</language>`.
- All three must be generated at build time and present in `out/`.

## 5. Accessibility (WCAG 2.1 AA)

**Structure**

- One `<h1>` per page; heading levels never skip.
- Landmarks: `<header>`, `<nav aria-label="ناوبری اصلی">`, `<main>`, `<footer>`, `<article>`, `<aside>` for the TOC.
- Skip link as the first focusable element: «پرش به محتوای اصلی».
- Page language `fa`; every inline Latin block carries `lang="en"` so screen readers switch voice.

**Keyboard**

- Visible focus on every interactive element, 2 px accent ring with offset.
- No keyboard traps; the mobile menu and any accordion release focus on close.
- TOC links move focus to the target heading (`tabindex="-1"` on headings).
- The search input is reachable and results are announced (`aria-live="polite"`).

**Persian-specific**

- Screen readers switch pronunciation at `lang` boundaries; a Latin term without `lang="en"` will be read with Persian phonology and become unintelligible.
- Abbreviations and units get `<abbr title>` where the expansion is not obvious.
- Directional icons have `aria-hidden="true"` when decorative, or a Persian `aria-label` when meaningful.
- Tables use `<th scope>`; a `<caption>` is mandatory for data tables.
- Do not use `aria-label` in Latin when the visible label is Persian.

**Content**

- Alt text for every meaningful image; empty `alt` for decorative.
- Link text is meaningful in isolation — never «اینجا کلیک کنید».
- No information conveyed by colour alone.
- Contrast ≥ 4.5:1 for text, 3:1 for large text and UI boundaries.

**Motion and preference**

- `prefers-reduced-motion` removes all transitions except colour.
- Nothing auto-plays.

## 6. Performance

Budgets are in `docs/01-product-requirements.md`. How to hold them:

- The search index is a separate chunk fetched only on `/search`.
- No client component above the article body; wrapper components stay server-rendered.
- Fonts: two families maximum, subset to Arabic + Latin, preloaded, `display: swap`.
- Images: explicit dimensions on every `<img>`/`<Figure>` to prevent CLS; AVIF/WebP with `srcset`.
- No Moment.js, no large date library — `Intl` only.
- No animation library.
- No icon library bundle: import individual icons or inline the handful used.

## 7. Testing strategy

| Layer | Tool | Must cover |
|---|---|---|
| Unit | Vitest | `normalize`, `toPersianDigits`, `toJalali`, `slug` validation, Zod schemas, `readingTime`, TOC extraction, glossary matcher |
| Content | Vitest (build-time) | every document parses; every `related`/`techniques`/`ref` resolves; no duplicate slugs; no Arabic yeh/kaf in content |
| Component | Vitest + `renderToStaticMarkup` | Callout variants, DataTable RTL, Steps numbering, SearchResults empty state |
| E2E | Playwright | home → pillar → article; search finds a known term; theme persists; 404; print route renders; keyboard-only path to an article |
| Build | CI | `typecheck` → `lint` → `test` → `build` → assert `out/` contains sitemap, feed, index, 404 |

**Glossary matcher tests are mandatory.** The v1 matcher (M1-18) covers first-occurrence-only, no linking inside headings/links/code/props, alias matching, no self-link on a term page, and Persian/Latin boundary handling. ZWNJ variants and overlapping terms (longest wins) are required by M2-08…M2-11, when the matcher gains normalization.

## 8. QA checklist per page type

**Article**

- [ ] Title, summary, level, tags, reading time visible
- [ ] TOC matches headings; scrolling highlights correctly
- [ ] References render with correct order and links
- [ ] Related and backlinks present
- [ ] Glossary terms linked once each
- [ ] Tables scroll horizontally on mobile without breaking the page
- [ ] Print output is readable, nav gone, figures not split

**Recipe**

- [ ] Yield and times visible and Jalali-independent
- [ ] Ingredients grouped; Persian digits; quantities align
- [ ] Steps numbered RTL; timers readable
- [ ] `Recipe` JSON-LD validated
- [ ] Technique links resolve

**Glossary / Path / Tag / Search / 404**

- [ ] Index grouping correct (Persian alphabetical order, not code-point order)
- [ ] Empty states are helpful and offer a way forward
- [ ] Search: query with ZWNJ, without ZWNJ, half-word, and Latin term all return the article
- [ ] 404 offers search and pillars

## 9. Browser support

Latest two versions of Chrome, Firefox, Safari, and Edge; iOS Safari 16+; Chrome Android. No IE, no legacy Edge. `backdrop-filter` and `:has()` may be used with graceful fallbacks only.

## 10. Pre-launch gate

1. Zero build warnings or type errors.
2. Lighthouse on the exported build: Performance ≥ 95, A11y ≥ 95, Best Practices ≥ 95, SEO 100 (article page, mobile).
3. Rich Results Test passes for article, recipe, glossary, breadcrumbs.
4. Keyboard-only walkthrough of all templates.
5. Screen-reader spot check (NVDA or VoiceOver) on one article and one recipe.
6. Print preview check on one article, one recipe, one path.
7. Sitemap, robots, and feed return valid output with absolute URLs.
8. No 404s in the internal link audit.