# 08 · Roadmap and Tasks

Work strictly in order. Each phase has an exit condition; do not begin the next phase until the current one passes it. Every phase ends with a commit (or a small series) and a docs update if anything deviated.

**Phase dependency:** 0 → 1 → 2 → 3 → 4 → 5 → 6 → 7. Phase 2 may overlap the end of Phase 1 only if the article layout is already stable.

---

## Phase 0 · Foundation

Goal: a repository that builds, exports, and renders one Persian RTL page with the design tokens in place.

- [x] **T0.1** Initialise git, `.gitignore` (node_modules, `.next`, `out`, `.env*.local`, OS files)
- [x] **T0.2** Scaffold Next.js + TypeScript strict + App Router; configure `output: 'export'`, `images.unoptimized`, trailing-slash policy, and `basePath` from env
- [x] **T0.3** Tailwind v4 with CSS-first config; map the semantic tokens from `docs/04-design-system.md`
- [x] **T0.4** Self-host Vazirmatn via `next/font/local`; choose and document the display family
- [x] **T0.5** Root layout: `lang="fa" dir="rtl"`, metadata base, skip link, no-flash theme script
- [x] **T0.6** Theme toggle (light/dark/system-persisted) with no hydration warnings
- [x] **T0.7** `src/lib/normalize.ts` (Arabic yeh/kaf → Persian, ZWNJ handling, digits, trim) + tests
- [x] **T0.8** `src/lib/numerals.ts` (Persian digits) and `src/lib/dates.ts` (Jalali via `Intl`) + tests
- [x] **T0.9** Header, Footer, container primitives, prose wrapper
- [x] **T0.10** ESLint + Prettier + import alias `@/`; scripts: dev, build, preview, lint, typecheck, test
- [x] **T0.11** `.env.example` with `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_BASE_PATH`

**Exit:** `npm run build` produces `out/`; a Persian placeholder page renders RTL in both themes; typecheck, lint, and tests pass; the year/date on the page is Jalali.

---

## Phase 1 · Content pipeline and article rendering

Goal: any valid MDX file in `content/` becomes a correctly rendered static page, and invalid content fails the build with a readable error.

- [x] **T1.1** Section config (`src/lib/sections.ts`): id, Persian label, description, order, route
- [x] **T1.2** Zod schemas for article, recipe, glossary, path, page (`src/lib/schemas.ts`)
- [x] **T1.3** Loader (`src/lib/content.ts`): discovery, parse, validate, resolve references, derive reading time and TOC; in-memory cache
- [x] **T1.4** `generateStaticParams` for pillar landing, article, recipe, glossary, path routes *(path routes ship with Phase 3; M1 scope excludes `/paths`)*
- [x] **T1.5** Article page: header block, prose, TOC (lg+), references, related, backlinks, prev/next *(computed backlinks are M2-06)*
- [x] **T1.6** MDX component map: Callout, Steps/Step, DataTable, Figure, PullQuote, DoDont, KeyTakeaways, ScienceBox, IngredientTable
- [x] **T1.7** Recipe page with grouped ingredients and numbered steps
- [x] **T1.8** `not-found.tsx` with search entry and pillar links
- [x] **T1.9** Two seed documents (one article, one recipe) to exercise every component *(shipped as 2 articles + 1 recipe to cover both article variants and the recipe template)*
- [x] **T1.10** Content validation tests: duplicate slugs, unresolved ids, missing required fields, Arabic yeh/kaf detection

**Exit:** the two seed documents render from the exported build; a deliberately broken document fails the build naming the file and field; tests cover the failure modes.

**Status:** complete as M1 Workstream B (M1-08 … M1-15). See the implementation notes in `docs/10-implementation-plan.md`.

---

## Phase 2 · Glossary engine

Goal: Persian term matching that is correct, fast, and tested. This is the highest-risk module — do it before the site is wide.

- [x] **T2.1** Glossary collection loader + `/glossary` index grouped by Persian alphabetical order
- [x] **T2.2** `/glossary/<slug>` term page with `DefinedTerm` data prepared *(page ships in M1; JSON-LD is Workstream E)*
- [x] **T2.3** Remark/rehype plugin: match terms and aliases in body text; link first occurrence only
- [ ] **T2.4** Skip headings, links, code, and existing component props *(done in M1-18)*; longest match wins on overlap **(M2-10)**
- [ ] **T2.5** Normalized matching (ZWNJ-insensitive, yeh/kaf-insensitive) without corrupting the visible text — **preserve the original characters in output** **(M2-08, M2-09)**
- [ ] **T2.6** `<GlossaryTerm>` rendering with accessible tooltip and keyboard focus *(link and focus ring ship in M1; tooltip is M2-11)*
- [ ] **T2.7** Full test suite for the matcher (see `docs/07-quality-seo-a11y.md` §7) *(v1 cases and fixtures cover M1-18; ZWNJ and overlap cases follow their features)*
- [x] **T2.8** Guard: no term is linked more than once per document; no self-link on a glossary page

> **v1 shipped in M1 Workstream C (M1-16 … M1-18).** The matcher is deliberately conservative: exact term and alias only, first occurrence, no ZWNJ folding and no overlap resolution. Those, plus tooltips, are the M2 items named above. See `docs/02-architecture.md` D-14.

**Exit:** the matcher test suite passes including ZWNJ and alias cases; an article with three glossary terms renders three correct links and no false positives; build time is unaffected on 100 documents.

---

## Phase 3 · Discovery

Goal: a reader can find content four ways — browse, tag, search, or a learning path.

- [ ] **T3.1** Home: hero, six pillars, featured articles, entry points to search and paths
- [ ] **T3.2** Pillar landing pages with tag and level filters (client-side, no layout shift)
- [ ] **T3.3** `/tags` cloud and `/tags/<tag>` listings
- [ ] **T3.4** Search index builder script; wired into `npm run build`
- [ ] **T3.5** `/search` page: MiniSearch client, normalized query, Persian result counts, empty and error states, `?q=` sync
- [ ] **T3.6** `/paths` and `/paths/<slug>` with ordered lessons and per-lesson completion-free progress display
- [ ] **T3.7** Related-content computation (shared tags + explicit `related` + backlinks)
- [ ] **T3.8** Pagination or "load more" on listings if counts exceed ~24

**Exit:** a search for a term with and without ZWNJ returns the same article; every pillar lists its content; a path orders lessons correctly; the index is excluded from article-page bundles (verify in the build analysis).

---

## Phase 4 · Quality pass

Goal: the site is comfortable, accessible, and printable on real devices.

- [ ] **T4.1** Responsive audit at 360 / 768 / 1024 / 1280
- [ ] **T4.2** Keyboard-only walkthrough of every template; fix focus order and visibility
- [ ] **T4.3** Screen-reader spot check; verify `lang` boundaries on Latin terms
- [ ] **T4.4** Contrast audit in both themes; fix failures
- [ ] **T4.5** Print stylesheet: articles, recipes, paths
- [ ] **T4.6** Reduced-motion support; remove any non-essential animation
- [ ] **T4.7** Image pipeline script (AVIF/WebP, dimensions) and explicit sizing everywhere
- [ ] **T4.8** Bundle analysis: enforce the article-page JS budget
- [ ] **T4.9** 404, error, and empty states reviewed in both themes

**Exit:** the QA checklist in `docs/07-quality-seo-a11y.md` §8 passes for every template; print preview is clean; no layout shift on font or image load.

---

## Phase 5 · SEO and structured data

- [ ] **T5.1** Metadata factory per route type with canonical URLs and OG tags
- [ ] **T5.2** `WebSite` + `SearchAction` in the root layout
- [ ] **T5.3** `Article`, `Recipe`, `DefinedTerm`, `BreadcrumbList` JSON-LD
- [ ] **T5.4** Sitemap, robots, RSS feed
- [ ] **T5.5** Static OG image(s); `og:locale = fa_IR`
- [ ] **T5.6** Validate: Rich Results Test, `out/` inspection for absolute URLs
- [ ] **T5.7** Internal link audit; no 404s

**Exit:** every page has unique metadata; structured data validates; sitemap and feed are correct in `out/`; Lighthouse SEO = 100.

---

## Phase 6 · Seed content

Goal: the site is genuinely useful, not a demo shell. Facts must be correct and referenced.

M1 requirement is the smaller launch corpus (6 articles, 3 recipes, 10 terms, 3 pages); the Phase 6 counts below are the full-library target for M2/M3.

- [x] **T6.1** `content/taxonomy.yml` finalised *(M1: 14 canonical tags with Latin ids; can grow without breaking URLs)*
- [ ] **T6.2** 20 glossary terms (list in `docs/03-content-model.md` §13) *(12 shipped in M1)*
- [ ] **T6.3** 12 articles across six pillars *(7 shipped in M1: one per pillar + `techniques/thermal-shock`)*
- [ ] **T6.4** 6 recipes, each linked to its technique/science articles *(3 shipped in M1)*
- [ ] **T6.5** 2 learning paths with verified ordering *(M2)*
- [x] **T6.6** 3 pages: about, contact, privacy
- [ ] **T6.7** Editorial review of every document against `docs/05-persian-editorial-guide.md` §10 *(M1 content authored to the guide; the formal review pass is M3-16)*
- [ ] **T6.8** Image set: covers and figures, optimized, with alt text *(M1 figures are six authored SVG diagrams with alt text and explicit dimensions; cover rendering and the image pipeline are M2-12. `generate_image` is unavailable here, so raster art is out of scope)*

**Exit:** every article has `<KeyTakeaways>` and references where required; no unresolved ids; no Arabic yeh/kaf; glossary coverage for every technical term used.

---

## Phase 7 · CMS and deploy readiness

- [x] **T7.1** `public/admin/index.html` mounting Sveltia, version pinned (`@sveltia/cms@5.6.2`)
- [x] **T7.2** `config.yml` mirroring the content model exactly (collections, fields, hints, media) — validated against `src/lib/schemas.ts` and the Sveltia 5.6.2 JSON schema
- [ ] **T7.3** Auth verified from a deployed URL (PAT for solo; worker if team) — **unverified: no deploy target yet**
- [x] **T7.4** Local backend verified; production config does not enable it — *deviation: Sveltia 5 has no local backend. Local editing uses the File System Access API ("Work with Local Repository"); the production config has no local flag because no such flag exists. The create/edit/delete round-trip is still a human check.*
- [ ] **T7.5** CMS walkthrough: create → validate → publish → build → live — **unverified: needs a human in Chromium**
- [ ] **T7.6** `docs/editor-guide-fa.md` in Persian *(M3-17)*
- [x] **T7.7** GitHub Actions: typecheck, lint, test, build, upload artifact
- [x] **T7.8** Host-agnostic deploy notes (root vs subpath, `NEXT_PUBLIC_*`) — in `README.md`; no host chosen
- [ ] **T7.9** Pre-launch gate in `docs/07-quality-seo-a11y.md` §10 — run against the exported build; the live-URL and Lighthouse items need a host (M3)

**Exit:** an editor publishes a new article through the CMS and it appears after CI deploys, with no developer involvement.

> **M1 state:** CI is in place and builds/uploads the export, but there is no deploy job and no live URL. The exit line above is therefore **not** met yet; it is the first thing M2 needs.

---

## Backlog (explicitly not scheduled)

- Comments (Giscus) — declined
- Newsletter — declined
- Reading-progress tracking — declined
- Bilingual fa/en — declined
- Dynamic OG images — rejected (D-09)
- Site-wide command palette
- Full-text search server / instant indexing
- Cook-mode (screen-awake, step-by-step)
- Recipe scaling calculator
- Unit converter

## Agent reporting format

At the end of each phase, report:

1. Phase and tasks completed (by id)
2. Files created/modified
3. Exit-condition evidence (commands run, results, screenshots where relevant)
4. Deviations from the docs and why
5. Blockers or new open questions