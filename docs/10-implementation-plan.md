# 10 · Implementation Plan — 3 Production Milestones

A three-milestone plan where **each milestone ends with a deployed, production-ready website**. Scope grows between milestones; nothing ships as a stub.

- **M1** contains every core capability of the product. At the end of M1 the site is live, usable, and maintainable.
- **M2** adds new capabilities (paths, tags, filters, richer glossary, print, images) on top of a working site.
- **M3** improves the experience and proves it (search tuning, accessibility, performance, SEO validation, editorial finish).

The detailed task list in `docs/08-roadmap.md` remains the source of truth for requirements; this document regroups it.

---

## 1. The rule that shapes every milestone

**No half-built surface.** A route either exists and is complete, or it does not exist and nothing links to it. Navigation, sitemap, feed, and internal links only reference routes that are live in the current milestone.

Consequences:

- M1 does not ship `/paths`, `/tags`, or filter UIs, and does not link to them.
- M2 adds those routes *and* the links to them in the same change.
- A milestone is not "done" because the code compiles — it is done when the exported build is deployed and the production gate in §3 passes.

---

## 2. Milestone summary

| | **M1 · Launchable Core** | **M2 · Depth & Discovery** | **M3 · Experience & Assurance** |
|---|---|---|---|
| **Theme** | The complete reference site, v1 | More ways to find and apply knowledge | Comfort, speed, trust, and polish |
| **New capabilities** | Home, 6 pillars, articles, recipes, glossary + inline links, search, static pages, CMS, SEO, deploy | Learning paths, tags, pillar filters, pagination, related/backlinks, glossary v2, print, image pipeline | Search tuning, TOC scroll-spy, breadcrumbs/prev-next, full a11y, performance budget, SEO validation, editorial review |
| **Content** | 6 articles (one per pillar), 3 recipes, 10 terms, 3 pages | +6 articles, +3 recipes, +10 terms, 2 paths | Editorial review of everything; no count change |
| **Production state** | Live, navigable, referenced, editable through CMS, CI-deployed | Same site + new routes, all complete | Same site, measurable quality targets met |

**Dependency:** M1 → M2 → M3. Do not start M2 work on a site that cannot be deployed.

---

## 3. Production-ready gate (must pass at the end of *every* milestone)

This is cumulative. M1 establishes it; M2 and M3 must keep it true.

1. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` all pass from a clean checkout.
2. The exported `out/` is deployed to a static host and opened — not just `npm run dev`.
3. Every route present in the milestone returns 200; no dead internal links; unknown routes render the 404 page.
4. RTL is correct at 360 / 768 / 1280 px in light and dark themes.
5. No hydration warnings, console errors, or layout shift on load.
6. Keyboard-only navigation reaches every interactive element; focus is visible; skip link works.
7. Text contrast ≥ 4.5:1 in both themes.
8. Every page has a unique title, description, and canonical URL.
9. No placeholder, lorem, "coming soon", or invented fact. Every science/method/technique/ingredient claim carries a reference.
10. An editor can create a document in `/admin/` and publish it without touching git.
11. Docs updated for anything that deviated.

If a gate item cannot pass, the milestone is not finished — reduce scope rather than ship it broken.

**M1 status of items 2 and 10:** both require a public URL and a human CMS session. No deploy target has been chosen (a deliberate M1 decision) and no editor has yet exercised the CMS UI, so both are recorded as **unverified** rather than silently ticked. Every other item was verified against the exported `out/`; the evidence is in `docs/10-implementation-plan.md` §4, Workstream H.

---

## 4. Milestone 1 · Launchable Core

**Ship state:** a real Persian reference site. A reader can arrive at the home page, browse six pillars, read complete articles and recipes, follow inline glossary links, search the library, and read the static pages. An editor can publish through the CMS, and CI deploys every merge.

**Live routes at the end of M1**

```
/                         /glossary
/fundamentals … /science  /glossary/<slug>
/<section>/<slug>         /about
/recipes                  /contact
/recipes/<slug>           /privacy
/search                   404
/sitemap.xml  /robots.txt  /feed.xml
```

**Intentionally not present yet (and not linked):** `/paths`, `/tags`, pillar filters, pagination, print styles, image conversion pipeline.

**Exit gate**

```bash
npm ci
npm run typecheck && npm run lint && npm test && npm run build
# deploy out/ to the host, then run the §3 checklist against the live URL
```

### Workstream A — Foundation

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M1-01 | Repo hygiene + Next.js App Router + TS strict (`noUncheckedIndexedAccess`, `noImplicitOverride`); static export config (`output: 'export'`, `images.unoptimized`, trailing slash, `basePath` from env) | `.gitignore`, `package.json`, `tsconfig.json`, `next.config.ts`, `.env.example` | `npm run build` emits `out/` | — | M |
| M1-02 | Tailwind v4 CSS-first config with every semantic token from `docs/04-design-system.md` §2; body/UI font Vazirmatn self-hosted; choose display family and document it | `src/styles/globals.css`, `src/lib/fonts.ts`, `docs/04-design-system.md` | Tokens used everywhere; no raw hex in components | M1-01 | M |
| M1-03 | ESLint, Prettier, `@/` alias, scripts (`dev build preview lint typecheck test`), Vitest + Playwright | `eslint.config.mjs`, `.prettierrc`, `vitest.config.ts`, `playwright.config.ts`, `package.json` | Lint clean; one passing test each | M1-01 | M |
| M1-04 | Root layout: `lang="fa" dir="rtl"`, `metadataBase`, skip link; no-flash theme script + toggle with persisted choice | `src/app/layout.tsx`, `src/components/layout/theme-*` | No flash; no hydration warning | M1-02 | M |
| M1-05 | Shell primitives: Header (pillars, recipes, glossary, search, about, theme toggle), Footer, `Container`, `Prose`, `Breadcrumbs` | `src/components/layout/*`, `src/components/ui/*` | Logical utilities only; all targets ≥ 44 px | M1-04 | M |
| M1-06 | `src/lib/strings.ts` — every Persian UI string centralized and typed | `src/lib/strings.ts` | No Persian literal in components | M1-04 | S |
| M1-07 | `normalize.ts` (`normalizeForSearch`, `normalizeForDisplay`), `numerals.ts`, `dates.ts` (Jalali via `Intl('fa-IR')`) + tests | `src/lib/{normalize,numerals,dates}.ts` | Tests cover ZWNJ, yeh/kaf, Persian digits, Jalali | M1-03 | M |

### Workstream B — Content pipeline and core templates

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M1-08 | Section config: six pillars with id, Persian label, description, order, route | `src/lib/sections.ts` | Enumerated once; routes read from it | M1-06 | S |
| M1-09 | Zod schemas: article, recipe, glossary, page — exactly `docs/03-content-model.md` | `src/lib/schemas.ts` + fixtures | Valid/invalid fixture tests; errors name file + field | M1-03 | L |
| M1-10 | Loader: discovery, `gray-matter`, validation, reference resolution, reading time, TOC extraction, in-memory cache | `src/lib/content.ts` | Unresolved ids / missing fields throw readable errors | M1-09 | L |
| M1-11 | Routes + `generateStaticParams`: pillar landing, article, recipe, glossary index/term, static pages, `not-found.tsx` | `src/app/**` | Every route appears in `out/`; unknown section 404s at build | M1-10 | L |
| M1-12 | MDX component map: `Callout`, `Steps`/`Step`, `DataTable`, `Figure`, `PullQuote`, `DoDont`, `KeyTakeaways`, `ScienceBox`, `IngredientTable` | `src/components/mdx/*` | Render tests in RTL; code blocks `dir="ltr"` | M1-11 | L |
| M1-13 | Article template: header block (title, summary, level, tags, reading time), prose, sticky TOC (lg+), references, explicit related, prev/next | `src/app/[section]/[slug]/page.tsx`, `src/components/layout/*` | TOC matches headings; anchors focus the heading | M1-12 | L |
| M1-14 | Recipe template: yield, prep/cook/total, grouped ingredients, numbered steps, tips, technique links | `src/app/recipes/[slug]/page.tsx` | Persian digits; RTL numbering; groups render | M1-12 | M |
| M1-15 | Content validation tests: duplicate slugs, unresolved ids, missing required fields, Arabic yeh/kaf | `src/lib/__tests__/content.test.ts` | Deliberately broken doc fails build with file + field | M1-10 | M |

### Workstream C — Glossary v1 (live inline links on day one)

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M1-16 | Glossary loader + `/glossary` index grouped by Persian alphabetical order (`Intl.Collator('fa')`) | `src/lib/glossary.ts`, `src/app/glossary/page.tsx` | Persian order, not code-point order | M1-10 | M |
| M1-17 | `/glossary/<slug>` term page with definition, optional body, seeAlso | `src/app/glossary/[slug]/page.tsx` | Term renders; links resolve | M1-16 | M |
| M1-18 | Auto-link plugin v1: exact term + alias match, first occurrence only, skip headings/links/code/props, no self-link on a glossary page, original characters preserved | `src/lib/mdx/glossary-plugin.ts`, `src/components/mdx/glossary-term.tsx` | Fixtures: one link per term, no false positives | M1-16 | L |

> M1 ships a **conservative** matcher and content written to exercise it safely. ZWNJ-insensitivity, overlap (longest-wins), and tooltips arrive in M2 (M2-08…M2-11). Do not ship a matcher that corrupts display text.

**Implementation notes (M1-08…M1-18, complete)**

- Section ids, labels, descriptions, order, and routes live once in `src/lib/sections.ts`; `[section]` enumerates only the six pillars and sets `dynamicParams = false`.
- The loader validates with Zod via `z.strictObject`, rejects Arabic yeh/kaf anywhere in a document, resolves references against published records only, and reports `file → field → reason`. Drafts are excluded from routes and from reference targets.
- Articles and recipes support optional `order`; recipes derive `totalMinutes` from prep + cook when it is omitted. Taxonomy synonyms are canonicalised and de-duplicated at load time.
- Related content on article, recipe, and glossary templates is the **explicit** `related` / `techniques` / `seeAlso` list. Computed backlinks remain M2-06.
- Tags render as non-link pills because `/tags` is not an M1 route. `/search` and the Phase 0 home were replaced by Workstream D; all M1 routes now resolve.
- The glossary v1 remark plugin links the first exact term/alias occurrence, walks component children but not attributes, skips headings/links/code/props, preserves the source characters, and takes `excludeSlug` on term pages. ZWNJ-insensitive matching and longest-wins overlap are explicitly deferred to M2-08…M2-11.
- To exercise every template without inventing filler, the current seed is a deliberate subset: 2 articles (`science/maillard-reaction`, `techniques/roux`), 1 recipe (`recipes/bechamel-sauce`), 6 glossary terms, and 3 pages. The Phase 6 seed counts (6 articles, 3 recipes, 10 terms in M1; 12/6/20 in the full library) are not reduced by this note.
- Verification: the exported `out/` was inspected, not just the dev server; see the gate checklist in §3.
- Export step: `npm run build` runs `next build` and then `scripts/flatten-rsc-segments.mjs`. Next 16.4.6 writes per-segment prefetch payloads through `path.join`, so on Windows a segment such as `/about/__PAGE__` lands at `out/about/__next.about/__PAGE__.txt` while the client requests `__next.about.__PAGE__.txt`; the script moves each payload to the flat, dot-joined name and removes the empty directory. It is a no-op where the exporter already emits flat files. Without it, every prefetch of a section, recipe, or static page logs a 404 in Windows previews. See D-16.

**Implementation notes (M1-19…M1-25, complete)**

- Home shows the authored `featured` articles. The seed corpus has none flagged, so the section falls back to the newest articles and is labelled «تازه‌ترین مقاله‌ها» rather than mislabelling ordinary content as featured.
- `public/search-index.json` is generated by `scripts/build-search-index.ts`, which runs before `dev` and `build` via `npm run index:search`. It is git-ignored because it is derived output. `tsx` runs the TypeScript builder; `minisearch` is the client index (D-04, D-18).
- Search normalization is shared: the builder strips MDX and applies `normalizeForSearch`, and the client normalizes both document fields and the query the same way. The index is fetched only on `/search`; articles never load it.
- `?q=` is external state read with `useSyncExternalStore`, so the URL is shareable and hydration stays clean without a state-copying effect. Results use Persian counts and an `aria-live` region; load failure and empty results both offer a way forward.
- `src/lib/seo.ts` composes every title pattern and emits canonical, Open Graph, Twitter, and `fa_IR` from one factory. The title template was removed from the root layout because recipes and glossary terms use different suffixes.
- JSON-LD is injected by one component: site-wide `WebSite` + `SearchAction` in the layout, and `Article`, `Recipe`, `DefinedTermSet`/`DefinedTerm`, and `BreadcrumbList` on the relevant routes. Numeric fields are converted to Latin digits; no `aggregateRating` or `review` is emitted.
- `sitemap.xml` contains every live route and excludes `/search` and drafts. Tag pages are not included because `/tags` is not an M1 route; adding them belongs with M2-03. `robots.txt` disallows `/admin/`, and `feed.xml` lists articles and recipes newest-first, 30 items, with absolute URLs.
- The OG image is a static 1200×630 JPEG at `public/images/og/default.jpg`; there is no dynamic OG route (D-09).
- Verification: all four gates pass; the export was audited for unique titles, canonical URLs, OG tags, parseable JSON-LD, and broken internal links. Search was smoke-tested on the exported build.

### Workstream D — Discovery (search only; browsing is via pillars)

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M1-19 | Home: hero, six pillars, featured articles, search entry | `src/app/page.tsx` | FR-1; no links to unshipped routes | M1-13 | M |
| M1-20 | Search index builder → `public/search-index.json`; wired as a pre-step of `npm run build` | `scripts/build-search-index.ts`, `package.json` | Index in `out/`; rebuilt on build | M1-07, M1-10 | M |
| M1-21 | `/search`: MiniSearch client, same normalization as index, Persian counts, empty + load-error states, `?q=` sync, `aria-live` results | `src/app/search/page.tsx`, `src/lib/search.ts` | FR-7; index never loads on article pages | M1-20 | L |

### Workstream E — SEO and structured data (complete for live routes)

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M1-22 | Metadata factory per route type: title pattern, description source, canonical | `src/lib/seo.ts`, route `metadata` | Unique title/description/canonical on every route | M1-11 | M |
| M1-23 | JSON-LD: `WebSite` + `SearchAction`, `Article`, `Recipe`, `DefinedTerm`, `BreadcrumbList`; Persian→Latin digits in numeric fields | `src/lib/json-ld.ts`, `src/components/seo/json-ld.tsx` | Rich Results Test passes for one of each | M1-22 | L |
| M1-24 | `sitemap.ts`, `robots.ts`, `feed.xml/route.ts` (`dynamic = 'force-static'`); drafts and `/search` excluded; `/admin/` disallowed | `src/app/{sitemap,robots}.ts`, `src/app/feed.xml/route.ts` | Present in `out/` with absolute URLs | M1-22 | M |
| M1-25 | Static OG image (1200×630, Persian text baked in an editor — never `next/og`); `og:locale = fa_IR` | image asset, `seo.ts` | No dynamic OG route | M1-22 | S |

### Workstream F — Launch content (real, referenced, complete) ✅ complete (M1-26 … M1-29)

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M1-26 ✅ | `content/taxonomy.yml` — canonical tags + stable Latin ids | `content/taxonomy.yml` | Validator accepts every launch tag | M1-09 | S |
| M1-27 ✅ | 6 articles, one per pillar, each with `<KeyTakeaways>` and references where required | `content/<pillar>/*.mdx` | Authoring checklist `docs/03-content-model.md` §12 | M1-26 | L |
| M1-28 ✅ | 3 recipes + 10 glossary terms covering the technical terms used in the 6 articles | `content/recipes/*.mdx`, `content/glossary/*.mdx` | Every technical term used exists in the glossary | M1-27 | L |
| M1-29 ✅ (deviations) | 3 pages (about, contact, privacy) + covers and figures with alt text and explicit dimensions | `content/pages/*.mdx`, `public/images/**` | Pages export; images sized; alt describes content | M1-26 | M |

> Content is authored, not generated. If a reference cannot be verified, leave it out and flag it.

**Implementation notes (M1-26…M1-29)**

- Launch corpus: 7 articles — one per pillar (`fundamentals/mise-en-place`, `techniques/roux`, `methods/heat-transfer`, `ingredients/salt`, `science/maillard-reaction`, `tips/knife-sharpening`) plus `techniques/thermal-shock`, which the two new recipes need as a resolvable `techniques` target. Every article carries `<KeyTakeaways>`; methods, ingredients, techniques, and science articles carry `references`.
- 3 recipes (`bechamel-sauce`, `persian-steamed-rice`, `perfect-boiled-eggs`) and **12** glossary terms — 2 over the M1 target of 10. The extra terms (`tabesh`, `osmosis`) are used by the new articles and would otherwise be undefined. The roadmap's "12" figure for M2 is now met ahead of schedule; M2 should not reduce it.
- `content/taxonomy.yml` holds 14 canonical tags with Latin ids. The unused `یخچال` tag was dropped.
- **Deviation (figures):** `generate_image` is unusable in this environment (permanent `Invalid credential`). The six required figures are hand-authored SVG diagrams (1200×675, explicit `width`/`height`, Persian labels) in `public/images/{fundamentals,methods,ingredients,tips,recipes}/`. They are explanatory, not decorative, and every one has descriptive alt text.
- **Deviation (covers):** no template renders `cover` — only the recipe JSON-LD consumes it — so no cover images were produced. Adding a hero renderer is not an M1 task; record it for M2 with the image pipeline (M2-12). The schema keeps validating `cover`/`coverAlt`.
- Three pages were materially expanded rather than created as stubs: `about`, `contact`, `privacy` all carry real Persian prose consistent with what the site actually does (no tracking, no accounts).

### Workstream G — CMS, CI, deploy

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M1-30 ✅ | `public/admin/index.html` (Sveltia, pinned) + `config.yml` mirroring the schema exactly, Persian hints, `draft` default `true`, preview disabled | `public/admin/*` | Validation checklist `docs/06-cms-sveltia.md` §9 | M1-09 | L |
| M1-31 ✅ (deviation) | Local backend (`npm run cms`) verified; production config does not enable it; PAT auth documented | config, `docs/06-cms-sveltia.md` | Create/edit/delete round-trips locally | M1-30 | M |
| M1-32 ✅ | GitHub Actions: install → typecheck → lint → test → build → assert `out/` contains sitemap, feed, index, 404 → upload artifact | `.github/workflows/ci.yml` | Green on `main` | M1-24 | M |
| M1-33 ⚠️ documented, no deploy | Deploy `out/` to the chosen host; document root vs subpath and `NEXT_PUBLIC_*`; verify live URL | `README.md`, deploy config | Public URL serves the site | M1-32 | M |

**Implementation notes (M1-30…M1-33)**

- Sveltia is pinned to `@sveltia/cms@5.6.2` from unpkg (verified reachable). `config.yml` was validated three ways: it parses as YAML, its field sets/defaults/patterns match `src/lib/schemas.ts`, and it passes Ajv validation against the official Sveltia 5.6.2 `CmsConfig` JSON schema. The production config uses `auth_methods: [token]` and contains **no** `local_backend`, no `locale`, and no preview.
- **Deviation (M1-31):** Sveltia v5 ignores `local_backend` and has no `decap-server` equivalent, so `npm run cms` does not exist and the Decap local-proxy workflow in the original spec is not reproducible. Local editing is `npm run dev` → `http://localhost:3000/admin/index.html` → **Work with Local Repository** in a Chromium-based browser (File System Access API). `docs/06-cms-sveltia.md` §3–§9 were rewritten accordingly.
- The interactive create/edit/delete round-trip is **not** verified: it needs a human in Chromium, either picking a directory or supplying a GitHub token. It stays open in the `docs/06-cms-sveltia.md` §9 checklist and in §3 item 10 below.
- **Deviation (M1-33):** there is no deploy target yet, by decision. CI builds and uploads the export as an artifact, and `README.md` documents root vs subpath hosting and both `NEXT_PUBLIC_*` variables, driven by GitHub **repository variables** so no host is hard-coded. The live-URL verifications (gate items 2 and 10) are recorded as **unverified**.

### Workstream H — Production gate

| ID | Task | Verify | Deps | Size |
|---|---|---|---|---|
| M1-34 ✅ | Responsive + RTL pass at 360 / 768 / 1280 both themes | Screenshots per template | M1-33 | M |
| M1-35 ✅ | Keyboard pass, contrast check, landmarks, `lang` boundaries, 404 review | Notes + fixes | M1-33 | M |
| M1-36 ✅ (2 items unverified) | Run §3 gate on the deployed URL; record evidence; fix or cut scope | Signed-off checklist | M1-34, M1-35 | M |

**Gate evidence (exported `out/`, served by `npm run preview` at `http://127.0.0.1:4173`)**

Reproducible scripts added for this gate:

| Command | What it proves |
|---|---|
| `npm run typecheck` / `lint` / `test` | 108 unit tests pass |
| `npm run build` | 41 static pages; search index rebuilt (22 records) |
| `npx tsx scripts/audit-export.ts` | 39 HTML files: no broken internal links, no `<img>` without alt or dimensions, no duplicate title/description/canonical; noindex pages declare no canonical |
| `npx tsx scripts/check-contrast.ts` | every token pair meets 4.5:1 (3:1 for non-text) in both themes, read from `globals.css` |
| `npm run test:e2e` | 20 Playwright tests: RTL and no overflow at 360/768/1280 × light/dark on all 9 templates with screenshots in `test-results/gate/`, theme cycle + persistence, computed contrast on every template, skip link and a full tab walk with visible focus, landmarks and `lang="en"` direction, 404 response and `noindex`, every sitemap URL returns 200 with a canonical |

Gate item by item:

1. ✅ Typecheck, lint, test, build pass.
2. ⚠️ **Unverified as a public URL** — no host chosen. Verified against the exported `out/` served by `npm run preview` (not the dev server).
3. ✅ Every sitemap route returns 200; no broken internal links (audit script); unknown routes return a real 404 with the 404 page.
4. ✅ RTL correct at 360/768/1280 in both themes, no horizontal overflow, screenshots per template.
5. ✅ No hydration warnings or console errors in any Playwright run.
6. ✅ Skip link is the first Tab target and moves focus to `#main-content`; every focus stop has a visible ring.
7. ✅ Computed contrast passes on every template in both themes; two light-theme tokens were fixed to get there (see below).
8. ✅ Unique title, description, and canonical on every indexable route.
9. ✅ No placeholder or "coming soon" text; references present on every science/method/technique/ingredient article; figures have real captions and alt text.
10. ⚠️ **Unverified** — the CMS round-trip needs a human in Chromium (§9 checklist).
11. ✅ These notes, `docs/06-cms-sveltia.md`, `README.md`, and `docs/08-roadmap.md` updated.

**Defects found by the gate and fixed**

- Light theme `--gold` (`#a9721a`) was 3.85:1 on `--bg`; darkened to `#8a5c12` (5.44:1). It is only used for the science callout title and a border.
- Light theme `--accent` (`#b4502a`) was 4.10:1 on `--accent-soft` and 4.38:1 on `--surface-muted`; darkened to `#ab4a25`. The level badge now uses `--accent-hover` for text.
- `Step` rendered its title as `<p>` inside children that may themselves be a Markdown paragraph, so the browser closed the title element early and step headings fell back to unstyled body text on the two recipes that pass `<p>` children. Now `<div>`, with a regression test.


---

## 5. Milestone 2 · Depth & Discovery

**Ship state:** the same live site, now with learning paths, tags, filters, pagination, related content, a hardened glossary matcher, print output, an optimized image pipeline, and the full seed library.

**New routes:** `/paths`, `/paths/<slug>`, `/tags`, `/tags/<tag>` — plus navigation links to them, added in the same change.

**Exit gate:** all §3 items still pass, plus the M2 additions below.

### Workstream A — Discovery

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M2-01 | `/paths` list from validated path documents | `src/app/paths/page.tsx` | Ordered, complete cards | M1-11 | M |
| M2-02 | `/paths/<slug>` with ordered lessons, lesson notes, estimated time, and links to each article | `src/app/paths/[slug]/page.tsx` | Step refs resolve; order matches front matter | M2-01 | M |
| M2-03 | `/tags` cloud and `/tags/<tag>` listings using the stable Latin tag id | `src/app/tags/**` | FR-13; unknown tag 404s | M1-26 | M |
| M2-04 | Pillar landing filters by tag and level, client-side, no layout shift | `src/app/[section]/page.tsx` + filter components | FR-2; filtered URLs are shareable | M2-03 | L |
| M2-05 | Pagination / "load more" when a listing exceeds ~24 items | listing components | No duplicate items; stable URLs | M2-04 | M |
| M2-06 | Related-content engine: shared tags + explicit `related` + computed backlinks, merged and deduplicated | `src/lib/related.ts` | Backlinks appear without being authored | M1-10 | M |
| M2-07 | Show related + backlinks on article pages; add path membership where relevant | article template | No self-links; no drafts | M2-06 | S |

### Workstream B — Glossary v2

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M2-08 | Matcher: ZWNJ-insensitive and yeh/kaf-insensitive matching while preserving the original display characters | `src/lib/mdx/glossary-plugin.ts` | Output text identical outside inserted links | M1-18 | M |
| M2-09 | Overlap handling: longest match wins; one link per term per document; no linking inside existing links | plugin | Fixture tests for every skip case | M2-08 | M |
| M2-10 | Accessible `<GlossaryTerm>` tooltip: keyboard focus, escape to close, `aria-describedby` | `src/components/mdx/glossary-term.tsx` | Keyboard + SR pass | M2-08 | M |
| M2-11 | Full matcher test suite per `docs/07-quality-seo-a11y.md` §7 | `src/lib/mdx/__tests__/glossary-plugin.test.ts` | All listed cases pass | M2-09, M2-10 | M |
| M2-12 | Apply the matcher across all content; audit rendered links on real articles | report | 3 terms → 3 correct links; no false positives | M2-11 | S |

### Workstream C — Content, images, print

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M2-13 | +6 articles to reach 12 across six pillars | `content/<pillar>/*.mdx` | Authoring checklist passes | M1-27 | L |
| M2-14 | +3 recipes to reach 6, each linked to its technique/science article | `content/recipes/*.mdx` | Technique ids resolve; `Recipe` JSON-LD validates | M2-13 | L |
| M2-15 | +10 glossary terms to reach 20; every technical term used is covered | `content/glossary/*.mdx` | No uncovered term in the library | M2-13 | L |
| M2-16 | 2 learning paths with verified ordering (≥ 3 steps, no recipes) | `content/paths/*.mdx` | Refs resolve; no duplicates | M2-13 | M |
| M2-17 | Image pipeline: AVIF/WebP + responsive `srcset`, dimensions enforced; optimize existing covers/figures | `scripts/optimize-images.ts` | No CLS; originals stay out of `public/` | M1-29 | M |
| M2-18 | Print stylesheet for article, recipe, path: hide chrome, expand ScienceBox/Steps, show reference URLs, `break-inside: avoid` | `src/styles/print.css` | Print previews clean in Chrome + Firefox | M2-01 | L |

### Workstream D — Milestone gate

| ID | Task | Verify | Deps | Size |
|---|---|---|---|---|
| M2-19 | Responsive/keyboard/contrast pass on the new templates | Notes + fixes | M2-18 | M |
| M2-20 | Deploy and run §3 again, including link audit for the new routes | Signed-off checklist | M2-19 | M |

---

## 6. Milestone 3 · Experience & Assurance

**Ship state:** the final production site. Search is tuned for Persian, reading and navigation are polished, accessibility and performance budgets are met, SEO is validated, and the editorial standard is enforced.

**No new routes.** This milestone improves what exists.

### Workstream A — Reading and navigation

| ID | Task | Files | Verify | Deps | Size |
|---|---|---|---|---|---|
| M3-01 | TOC scroll-spy (IntersectionObserver), active-section styling, heading focus on click | `src/components/layout/table-of-contents.tsx` | Correct at 360 and 1280; reduced-motion safe | M2-20 | M |
| M3-02 | Breadcrumbs on all non-home pages; prev/next within a section; mirrored chevrons | shell components | No dead links; RTL correct | M2-20 | M |
| M3-03 | Search tuning: synonym expansion from taxonomy, Latin/transliterated term matching, title weighting, prefix + light fuzzy, "no results" suggestions | `src/lib/search.ts` | Persian query set from §8 passes | M2-20 | L |
| M3-04 | Glossary link quality audit across the full library; fix false positives and gaps | report + content/plugin fixes | Every technical term links correctly once | M2-12 | M |

### Workstream B — Accessibility and motion

| ID | Task | Verify | Deps | Size |
|---|---|---|---|---|
| M3-05 | Full keyboard walkthrough of every template; fix focus order and traps | Notes + fixes | M2-20 | M |
| M3-06 | Screen-reader spot check (NVDA/VoiceOver) on article, recipe, search; verify `lang` boundaries | Notes + fixes | M3-05 | M |
| M3-07 | Contrast audit in both themes; fix every failure (4.5:1 text, 3:1 UI) | Audit table | M2-20 | M |
| M3-08 | `prefers-reduced-motion`: remove all transitions except colour; no autoplay | Manual check | M3-01 | S |
| M3-09 | Empty, error, and 404 states reviewed in both themes | Manual check | M3-03 | S |

### Workstream C — Performance

| ID | Task | Verify | Deps | Size |
|---|---|---|---|---|
| M3-10 | Bundle analysis; enforce article-page first-load JS ≤ 100 KB gz; keep search index off article pages | Build analysis | M3-03 | M |
| M3-11 | Font subsetting/preload audit; two families max; `display: swap`; no CLS | Lighthouse | M2-20 | M |
| M3-12 | Lighthouse on the exported build (mobile, throttled 4G): Perf/A11y/BP ≥ 95, SEO 100 | Report per template | M3-10, M3-11 | M |

### Workstream D — SEO validation

| ID | Task | Verify | Deps | Size |
|---|---|---|---|---|
| M3-13 | Per-section static OG variants; verify `og:type`, `og:locale`, Twitter tags | Metadata audit | M1-25 | S |
| M3-14 | Rich Results Test for article, recipe, glossary term, breadcrumbs | Passing screenshots | M1-23 | M |
| M3-15 | Internal link audit: zero 404s, no orphan pages, canonical consistency | Crawl of `out/` | M2-20 | M |

### Workstream E — Editorial and launch

| ID | Task | Verify | Deps | Size |
|---|---|---|---|---|
| M3-16 | Editorial review of every document against `docs/05-persian-editorial-guide.md` §10 and the authoring checklist | Report per document | M2-16 | L |
| M3-17 | `docs/editor-guide-fa.md` in Persian: login, fields, images, components, publishing, build failures | Doc reviewed by the editor | M1-31 | M |
| M3-18 | Pre-launch gate `docs/07-quality-seo-a11y.md` §10; record results | All ten checks pass | M3-12, M3-14, M3-15 | M |
| M3-19 | Final deploy + smoke test from a clean checkout; tag the release | Live URL + tag | M3-18 | M |

---

## 7. Content growth across milestones

| Collection | M1 (launch) | M2 (full library) | M3 |
|---|---|---|---|
| Articles | 6 — one per pillar | 12 | editorial review |
| Recipes | 3 | 6 | editorial review |
| Glossary | 10 terms covering M1 articles | 20 terms covering all articles | link-quality audit |
| Paths | — | 2 | editorial review |
| Pages | 3 (about, contact, privacy) | 3 | review |
| Images | covers/figures with alt + dimensions | optimized AVIF/WebP `srcset` | subset/preload audit |

M1 content is chosen so the glossary matcher, MDX components, recipe groups, and references all have real examples. It is a small library, not a demo.

---

## 8. Ordering and parallelization

**Critical path:** M1-10 (loader) → M1-11 (routes) → M1-18 (glossary plugin) → M1-20 (index) → M1-22 (metadata) → M1-30 (CMS) → M1-33 (deploy) → M1-36 (gate).

- **Within a milestone, workstreams run in parallel once their deps are met.** In M1: foundation → pipeline → (templates ∥ search ∥ SEO ∥ content) → CMS/CI → gate.
- **Never parallelize against the content contract.** M1-09 (schemas) gates the loader, glossary, CMS config, and search index.
- **M2 content (C) is independent** of M2 discovery (A) and glossary (B); parallelize authoring across documents once the taxonomy is stable.
- **M3 is mostly audit-and-fix**; run A/B/C/D concurrently, then E.
- **Branches:** `feat/m1-<topic>`, `feat/m2-<topic>`, `fix/m3-<topic>`. One logical change per commit; code and content separate; Conventional Commits.

---

## 9. Mapping to the detailed roadmap

| Roadmap phase | Where it lands |
|---|---|
| 0 · Foundation | M1-A (M1-01…M1-07) |
| 1 · Content pipeline & article rendering | M1-B (M1-08…M1-15) |
| 2 · Glossary engine | M1-C (v1, M1-16…M1-18) + M2-B (v2, M2-08…M2-12) |
| 3 · Discovery | M1-D (search, M1-19…M1-21) + M2-A (paths/tags/filters/related, M2-01…M2-07) |
| 4 · Quality pass | M1-H (baseline) + M2-D + M3-B/C (full) |
| 5 · SEO & structured data | M1-E (M1-22…M1-25) + M3-D (validation/polish) |
| 6 · Seed content | M1-F (launch set) + M2-C (full set) + M3-E (review) |
| 7 · CMS & deploy | M1-G (M1-30…M1-33) + M3-E (editor guide, release) |

---

## 10. Agent protocol (per task)

1. **Read before write.** Re-read the task row and the docs it references.
2. **Announce the plan.** Task id, files, acceptance check.
3. **Smallest correct diff.** Do not reformat untouched files; record later-milestone issues instead of fixing them.
4. **No stubs.** If a task cannot be completed, cut it from the milestone and remove its links — do not ship a placeholder.
5. **Verify with the export.** `output: 'export'` hides bugs that dev mode does not.
6. **Stop on ambiguity.** Contradictory docs, unclear Persian wording, or a missing field → ask.
7. **Report honestly.** Unmet gate items are reported with the failing command output.
