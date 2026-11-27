# 01 · Product Requirements

## 1. Vision

Culinote is a Persian-language reference library for cooking fundamentals. It answers *why* as well as *how*: why meat browns, why rice steams correctly, why a sauce breaks, why salt changes texture. It is something a reader returns to, studies in order, prints, and trusts.

It is not a recipe blog, not a social platform, and not a storefront.

## 2. Problem

Persian-language cooking content is dominated by recipe collections with little explanation. Explanatory material exists mostly as translated social-media captions, which are unverified, unstructured, unsearchable, and unattributed. A learner who wants to understand technique has nowhere reliable to read in Persian.

## 3. Audience

| Segment | Need | Implication |
|---|---|---|
| Home cooks (beginner) | Confidence with basic technique | Plain language, explicit steps, no assumed vocabulary |
| Enthusiastic amateurs (core) | Systematic understanding | Cross-links, learning paths, depth |
| Food professionals / students | Precise reference, citable facts | References, exact temperatures, correct terminology |
| Recipe followers | Apply knowledge immediately | Recipes linked to the technique and science they demonstrate |

Assumed context: Persian-speaking, mobile-first, reading on variable connections. No assumption of culinary vocabulary — every technical term is defined in the glossary.

## 4. Goals

- G1 — Cover the six knowledge pillars with depth and accuracy.
- G2 — Every technical claim is attributable via a `references` list.
- G3 — Content is findable: search, tags, cross-links, learning paths.
- G4 — Reading experience is excellent in Persian: correct orthography, comfortable RTL typography, no layout defects.
- G5 — The site loads fast and works without JavaScript for reading.
- G6 — A non-technical editor can publish an article through the CMS without touching git.
- G7 — Pages print cleanly.

## 5. Non-goals

- User accounts, profiles, or personalization.
- Comments, forums, ratings, or social features.
- Shopping, affiliate links, or paid content.
- Videos as first-class content (an occasional external link is acceptable).
- Multi-language output.
- A native mobile application.

## 6. Content pillars

| # | Pillar | Persian | URL | Sample topics |
|---|---|---|---|---|
| 1 | Fundamentals | اصول و مبانی | `/fundamentals` | mise en place, seasoning, balancing taste, measuring |
| 2 | Techniques | تکنیک‌ها | `/techniques` | knife cuts, sautéing, searing, deglazing, whipping, kneading |
| 3 | Cooking methods | روش‌های پخت | `/methods` | moist vs dry heat, conduction/convection/radiation, oven, grill, steam, sous-vide |
| 4 | Ingredient knowledge | دانش مواد اولیه | `/ingredients` | salt, fats and oils, starch, dairy, acid, spices, proteins |
| 5 | Professional tips | نکات حرفه‌ای | `/tips` | equipment, knife sharpening, storage, food safety, kitchen workflow |
| 6 | Culinary science | علم آشپزی | `/science` | Maillard, caramelization, denaturation, gelatinization, fermentation, pH |
| 7 | Recipes | دستور‌ها | `/recipes` | applied demonstrations with categories |
| 8 | Glossary | واژه‌نامه | `/glossary` | term definitions, cross-linked from all content |
| 9 | Learning paths | مسیر‌های یادگیری | `/paths` | ordered sequences across pillars |

Cross-cutting: tags, related content, difficulty level, search, RSS.

## 7. Functional requirements

| ID | Requirement | Verified by |
|---|---|---|
| FR-1 | Home page presents the pillars, featured articles, and entry points to search and paths | Visual check |
| FR-2 | Each pillar has a landing page listing its articles, filterable by tag and level | Visual check |
| FR-3 | An article page shows title, summary, level, tags, references, reading time, and a table of contents | Visual check |
| FR-4 | Articles cross-link: related articles, glossary terms, and learning paths | Link audit |
| FR-5 | A recipe page shows yield, prep/cook time, grouped ingredients, numbered steps, and tips | Visual check |
| FR-6 | Glossary terms appear inline in body text as links on first occurrence | Unit + e2e test |
| FR-7 | Search covers titles, summaries, tags, glossary terms, and body text | Manual query set |
| FR-8 | Every page declares correct `lang`, title, description, and canonical URL | Build check |
| FR-9 | Valid JSON-LD for articles, recipes, glossary terms, breadcrumbs | Rich-results validation |
| FR-10 | Sitemap and RSS feed are generated at build time | Build check |
| FR-11 | Dark mode persists across navigations and follows the OS preference by default | Manual check |
| FR-12 | Print output of any article is readable, with navigation removed | Print preview |
| FR-13 | Tags aggregate across pillars at `/tags/<tag>` | Visual check |
| FR-14 | 404 page offers search and pillar links | Visual check |
| FR-15 | The CMS can create, edit, and delete articles, recipes, glossary terms, and paths | CMS walkthrough |

## 8. Non-functional requirements

**Performance budget** (measured on the exported build, mobile Lighthouse, throttled 4G):

- Lighthouse Performance ≥ 95, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 100 on an article page.
- LCP < 2.5 s, CLS < 0.05, INP < 200 ms.
- First-load JS on an article page ≤ 100 KB gzipped. The search index must not load on article pages.
- Fonts self-hosted, subset to Arabic script plus Latin, `font-display: swap`.

**Accessibility:** WCAG 2.1 AA. See `docs/07-quality-seo-a11y.md`.

**Content integrity:** no claim without a reference; no machine-translated filler; no placeholder lorem.

**Maintainability:** adding an article must require only adding a file — no code changes. Adding a whole pillar is a configuration change, not a refactor.

**Reliability:** the build is deterministic; identical inputs produce identical output.

## 9. Success criteria for the initial build

1. All of phases 0–7 in `docs/08-roadmap.md` complete and verified.
2. Seed content published: ≥ 12 articles across the six pillars, 6 recipes, ≥ 20 glossary terms, 2 learning paths.
3. Every route in the routing table renders correctly from the **exported** build, in both themes, at three viewport widths.
4. An editor can publish a new article through Sveltia CMS and see it live after the deploy pipeline runs.

## 10. Constraints and assumptions

- Content is authored in Persian; code, docs, and comments are in English.
- One primary editor; occasionally a second. This keeps CMS authentication simple (personal access token).
- No budget for paid services. Hosting must be free-tier capable.
- Persian typography depends on self-hosted fonts; no reliance on Google Fonts at runtime.

## 11. Out of scope (explicitly deferred)

Hosting provider, custom domain, analytics, comments, newsletter, progress tracking, and the license choice. The architecture must not depend on any of them.

## 12. Open questions

| # | Question | Needed by |
|---|---|---|
| Q1 | Which host, and will the site live at a domain root or a subpath? | Phase 7 |
| Q2 | Which license for content vs code? | Before public launch |
| Q3 | Is a Latin-letter reference for terms required in science articles, or optional? | Phase 6 (seed content) |
| Q4 | Should `editorial_workflow` (draft via pull request) be enabled in the CMS? | Phase 5 |
| Q5 | Are external image sources acceptable, or must all media be original? | Phase 6 |
