# AGENTS.md — Culinote

Canonical instruction file for AI coding agents working on this repository. Read this first, then the documents it links to.

## Project

**Culinote** (کولینوت) is a Persian-language (`fa`, RTL), fully static reference site about cooking fundamentals: techniques, ingredient knowledge, cooking methods, professional tips, and culinary science. It includes a recipes section for applied practice, a glossary, and learning paths.

The output is HTML/CSS/JS with **no server at runtime**. Next.js App Router with `output: 'export'`.

## Read before writing code

1. `docs/01-product-requirements.md` — what is in scope and how success is judged
2. `docs/02-architecture.md` — stack, routing, data flow, decision log
3. `docs/03-content-model.md` — every field you will consume or produce
4. `docs/04-design-system.md` — tokens, layout, RTL rules
5. `docs/05-persian-editorial-guide.md` — orthography and terminology rules
6. `docs/06-cms-sveltia.md` — the editorial interface
7. `docs/07-quality-seo-a11y.md` — metadata, structured data, accessibility
8. `docs/08-roadmap.md` — the phase you are currently in
9. `docs/09-engineering-standards.md` — how to write and commit
10. `docs/10-implementation-plan.md` — the three milestones and their agent-sized subtasks

## Hard constraints (do not violate)

- **Static export only.** `output: 'export'`. No API routes, no middleware, no ISR, no `revalidate`, no server actions, no `dynamic = 'force-dynamic'`.
- **Every dynamic route must use `generateStaticParams`.** A route that cannot be statically enumerated is a design bug.
- **Persian only.** No locale segment, no language switcher, no i18n framework. `html lang="fa" dir="rtl"`.
- **RTL via logical CSS properties only.** `ms/me/ps/pe/start/end/text-start/text-end`. Never `left/right` utilities. Directional icons mirror with `rtl:-scale-x-100`.
- **Content lives in `content/`, never in `app/`.** The CMS edits `content/`; route files must stay free of prose.
- **Slugs are Latin, kebab-case, and stored in front matter.** Never derived at render time from a Persian title.
- **Persian text handling goes through `src/lib/normalize.ts`.** Never write ad-hoc regexes for ي/ك/ZWNJ/teh-marbuta in components.
- **Reader-facing numbers are Persian digits**; inline Latin terms carry `lang="en"` and `dir="ltr"`.
- **No invented facts.** Culinary-science claims must be supportable and carry a `references` entry. Do not generate filler content to make a list look complete.
- **No tracking, no third-party embeds** unless explicitly requested.
- **Dark mode must not flash.** Theme class is set before first paint.

## Repository map (target state)

```
AGENTS.md                  ← you are here
README.md
docs/                      ← specifications (this set)
content/                   ← all authored content (MDX + YAML)
  fundamentals/ techniques/ methods/ ingredients/
  science/ tips/ recipes/ glossary/ paths/ pages/
  taxonomy.yml
public/
  admin/                   ← Sveltia CMS (index.html, config.yml)
  images/
src/
  app/                     ← routes only, thin
  components/              ← layout/ mdx/ ui/
  lib/                     ← content, normalize, dates, numerals, search, seo
  styles/
scripts/                   ← build-search-index, optimize-images
```

## Commands (available from Phase 0 onward)

| Command | Purpose |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Static export to `out/` |
| `npm run preview` | Serve `out/` locally (final verification) |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest unit tests |
| `npm run test:e2e` | Playwright smoke tests |
| `npm run index:search` | Rebuild the search index |
| `npm run cms` | Sveltia local backend proxy |

## Definition of done

A task is done only when **all** of these hold:

1. `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` pass.
2. The exported `out/` output was inspected via `npm run preview` — not just the dev server.
3. RTL layout was checked at 360 px, 768 px, and 1280 px widths, in both themes.
4. No hydration warnings or console errors.
5. Keyboard-only navigation reaches every interactive element; focus is visible.
6. Any new content passes the authoring checklist in `docs/03-content-model.md`.
7. Relevant docs were updated in the same change.

## Workflow rules

- Work **one phase at a time**, in the order defined in `docs/08-roadmap.md`. Do not start a later phase because it looks easy.
- Before starting a phase, restate its acceptance criteria and list the files you intend to touch.
- Prefer editing existing files over adding new abstractions. Do not refactor files outside the current phase.
- Adding a dependency requires a one-line justification in the commit message and, for anything non-trivial, an entry in the decision log.
- If a requirement is ambiguous or contradicts a document, stop and ask rather than guessing.
- Never commit secrets. `.env.local` is git-ignored; `.env.example` documents variables.

## Things that will break (learn these once)

| Symptom | Cause |
|---|---|
| `next build` fails with "Page is missing generateStaticParams" | Dynamic route without params enumeration |
| Build succeeds, deployed images 404 | `images.unoptimized` not set, or `basePath` mismatch |
| Hydration mismatch on theme | Theme class applied in a client effect instead of a pre-paint script |
| Persian dates show Gregorian | `Intl` called without `fa-IR`, or a date library without Jalali support |
| Text renders right-aligned but code blocks broken | Direction leaking; code blocks need `dir="ltr"` |
| Search returns nothing | Index not rebuilt after content change |
| Persian OG image renders disconnected letters | `next/og`/satori does not shape Arabic script — use a static image |
| ZWNJ rendered as a box | Font subset missing, or the character was stripped by a normalizer used for display |

## Current status

Phase 0 (foundation) is complete as M1 Workstream A (M1-01 … M1-07): scaffold, tokens/fonts, tooling, layout/theme, shell, UI strings, and Persian text utilities. M1 Workstream B (M1-08 … M1-15) and Workstream C (M1-16 … M1-18) are also complete: content loader and schemas, section/pillar, article, recipe, glossary, and static-page templates, MDX component map, and the conservative glossary linker. Workstream D and E (M1-19 … M1-25) are complete: the real home page, the build-time search index and `/search`, the metadata factory, JSON-LD, sitemap, robots, feed, and the static OG image. The seed corpus is a deliberate subset (2 articles, 1 recipe, 6 glossary terms, 3 pages) that exercises every template; `docs/10-implementation-plan.md` explains why. Next: Workstream F (launch content), then the CMS/deploy gate.