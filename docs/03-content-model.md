# 03 · Content Model

The front matter described here is the single source of truth. It is consumed by the renderer, the search index, and the CMS configuration. **If a field changes, three places must change together:** this document, the Zod schema, and `public/admin/config.yml`.

## 1. Collections

| Collection | Directory | Route | Schema | Seed count |
|---|---|---|---|---|
| Article | `content/<pillar>/*.mdx` | `/<pillar>/<slug>` | `articleSchema` | 12 |
| Recipe | `content/recipes/*.mdx` | `/recipes/<slug>` | `recipeSchema` | 6 |
| Glossary term | `content/glossary/*.mdx` | `/glossary/<slug>` | `glossarySchema` | 20 |
| Learning path | `content/paths/*.mdx` | `/paths/<slug>` | `pathSchema` | 2 |
| Page | `content/pages/*.mdx` | `/<slug>` | `pageSchema` | 3 |

Pillars: `fundamentals`, `techniques`, `methods`, `ingredients`, `science`, `tips`.

## 2. Article schema

```yaml
title: "واکنش میلارد"                 # required, Persian, 20–70 chars
slug: maillard-reaction               # required, latin kebab-case, unique per pillar
section: science                      # required, enum of the six pillars
summary: "چرا غذا قهوه‌ای می‌شود و چطور از این واکنش استفاده کنیم"
level: beginner                       # beginner | intermediate | advanced
tags: [شیمی غذا, حرارت]
related: [science/caramelization]     # collection/slug ids, must resolve
references:
  - title: On Food and Cooking
    author: Harold McGee
    year: 2004
    url: ""                           # optional
cover: /images/science/maillard.jpg   # optional
coverAlt: "پوسته قهوه‌ای نان تازه"      # required if cover is set
featured: false
order: 10                             # optional manual ordering in listings
publishedAt: 2026-01-01
updatedAt: 2026-02-01
draft: false
seo:
  title: ""                           # optional override (≤ 60 chars)
  description: ""                     # optional override (≤ 160 chars)
```

**Validation rules**

| Field | Rule |
|---|---|
| `title` | required, 20–70 characters, no trailing period |
| `slug` | required, `/^[a-z0-9]+(-[a-z0-9]+)*$/`, 3–80 chars, unique within its pillar |
| `section` | must equal the directory name |
| `summary` | required, 60–160 characters, plain text, no markdown |
| `level` | required for articles; defaults to `beginner` for recipes |
| `tags` | ≥ 1, Persian, trimmed, no duplicates; must exist in `content/taxonomy.yml` |
| `related` | ids must resolve; self-reference is an error |
| `references` | ≥ 1 for `science`, `methods`, `techniques`, `ingredients` pillars |
| `coverAlt` | required when `cover` is present |
| `publishedAt` | ISO date, not in the future |
| `draft` | drafts are excluded from routes, sitemap, RSS, and search |

## 3. Recipe schema

Extends the article fields (`title`, `slug`, `summary`, `tags`, `cover`, `coverAlt`, `publishedAt`, `updatedAt`, `draft`, `seo`, `references`) and adds:

```yaml
section: recipes
category: sauce                       # sauce | rice | protein | baking | salad | dessert
cuisine: فرانسوی                       # optional
difficulty: beginner
serves: "۴ نفر"
prepMinutes: 10
cookMinutes: 15
totalMinutes: 25
equipment: [قابلمه, همزن دستی]
ingredients:
  - group: "سس"
    items:
      - { quantity: 40, unit: گرم, name: کره, note: "" }
      - { quantity: 40, unit: گرم, name: آرد }
      - { quantity: 500, unit: میلی‌لیتر, name: شیر }
steps:
  - title: "ذوب کردن کره"
    text: "کره را روی حرارت متوسط ذوب کنید تا کف کند."
    minutes: 2
  - text: "آرد را اضافه کنید و ۲ دقیقه هم بزنید."
tips:
  - "نسبت طلایی بشامل: وزن مساوی کره و آرد."
techniques: [techniques/roux]          # links to the techniques demonstrated
```

**Validation rules**

| Field | Rule |
|---|---|
| `category` | enum; drives the `/recipes` filters |
| `serves` | Persian string (digits allowed as Persian numerals) |
| `prepMinutes`, `cookMinutes` | positive integers; `totalMinutes` derived if omitted |
| `ingredients[].items` | ≥ 1 item; each item requires `name` |
| `ingredients[].items[].quantity` | number or numeric string; may be `null` for "به مقدار لازم" |
| `steps` | ≥ 1; each requires `text` |
| `steps[].minutes` | optional positive integer used for an inline timer label |
| `techniques` | ids must resolve; ≥ 1 recommended so recipes teach something |

## 4. Glossary schema

```yaml
term: "واکنش میلارد"
slug: maillard-reaction
aliases: [میلارد, قهوه‌ای شدن]
definition: "واکنش میان اسید‌های آمینه و قند‌ها در دمای بالا که رنگ و عطر ایجاد می‌کند."
body: ""                              # optional MDX elaboration
seeAlso: [glossary/caramelization]
related: [science/maillard-reaction]
letter: "م"                            # optional override for the index
```

`definition` is what appears in tooltips and search results; it must be a single self-contained sentence-pair, 80–220 characters.

`aliases` feed the cross-linking plugin: **any** alias match links to the term, but only the first occurrence in a document is linked.

## 5. Learning path schema

```yaml
title: "مبانی آشپزخانه: از صفر"
slug: kitchen-basics
summary: "مسیری هشت‌قدمی برای کسی که می‌خواهد از پایه شروع کند."
level: beginner
audience: ["تازه‌کار"]
cover: /images/paths/kitchen-basics.jpg
estimatedMinutes: 120
steps:
  - ref: fundamentals/mise-en-place
    note: "قبل از هر چیز، نظم کاری را یاد بگیرید."
  - ref: techniques/knife-cuts
  - ref: methods/heat-transfer
```

Rules: ≥ 3 steps, all `ref` ids resolve, no duplicates, no recipes in a path.

## 6. Page schema

For static pages (about, contact, privacy): `title`, `slug`, `summary`, `seo`, plus an MDX body. Pages never appear in the search index unless they set `searchable: true`.

## 7. Slug policy

- Latin, lowercase, kebab-case, English or transliterated.
- Derived once, by hand, from the English concept — not from the Persian title.
- Treat as immutable: changing a slug breaks links and requires a redirect (not available in static export), so choose carefully.
- Uniqueness scope: within its pillar for articles; globally for recipes, glossary, paths, pages.

## 8. Taxonomy

`content/taxonomy.yml` holds the canonical tag list and synonyms:

```yaml
tags:
  - name: شیمی غذا
    synonyms: [شیمی آشپزی]
  - name: حرارت
```

- Article tags must be listed in this file; the validator rejects unknown tags.
- Synonymous tags are mapped to the canonical name at load time.
- Tags are displayed with their Persian spelling; the URL uses a percent-encoded tag or a stable Latin id from the same file (preferred: add `id: food-science`).

## 9. Cross-references

Format: `<collection>/<slug>` — e.g. `science/maillard-reaction`, `techniques/roux`.

- Unknown or self-referencing ids fail the build.
- Backlinks are computed, not authored: an article page lists everything that points at it.

## 10. Images

- Location: `public/images/<collection>/<slug>-<variant>.jpg`.
- Formats: AVIF + WebP, generated by `scripts/optimize-images.ts`; originals stay out of `public/`.
- Sizes: cover 1600×900, inline figure 1200 wide, thumbnail 640×360, OG 1200×630.
- `coverAlt` is mandatory and must describe the image, not repeat the title.
- File names are Latin kebab-case; never rename a published image.

## 11. MDX component set

These components are available in every body. The CMS editor cannot insert them visually, so authors type them — the reference must stay accurate.

| Component | Purpose | Notes |
|---|---|---|
| `<Callout type="tip\|note\|warning\|science">` | Contextual aside | One per ~400 words maximum |
| `<Steps>` / `<Step title>` | Numbered procedure | Auto-numbers in RTL |
| `<DataTable columns rows caption>` | Temperatures, times, ratios | Must be responsive; caption required |
| `<IngredientTable groups>` | Recipe ingredient display | Renders RTL-aligned, Persian digits |
| `<Figure src alt caption credit>` | Image with caption | `alt` required |
| `<PullQuote>` | Emphasis from the body | Do not use for citations |
| `<DoDont do dont>` | Correct vs incorrect practice | Two-column, stacks on mobile |
| `<ScienceBox title>` | Deep-dive explanation | Collapsible on mobile |
| `<KeyTakeaways items>` | Summary list at the end of an article | Required on every article |
| `<GlossaryTerm term>` | Inline term link | Normally injected by the plugin, not typed |

`<GlossaryTerm>` is the only component the pipeline injects automatically. Do not wrap terms manually.

## 12. Authoring checklist

Before a document is considered complete:

- [ ] `title` is specific and searchable, not clever
- [ ] `summary` reads as a standalone sentence pair
- [ ] `slug` is Latin and stable
- [ ] Every `level`, `tag`, `related`, and `references` entry is present and valid
- [ ] Claims in science/methods/ingredients content carry a reference
- [ ] `<KeyTakeaways>` present
- [ ] Glossary terms used in the body exist in `content/glossary/`
- [ ] Internal links use ids, not hard-coded URLs
- [ ] Images have `coverAlt` and descriptions
- [ ] Persian orthography passes the checklist in `docs/05-persian-editorial-guide.md`
- [ ] Body is not machine-translated filler
- [ ] `draft: false` only when the above are true

## 13. Seed content plan (Phase 6)

**Articles (12)**

| Pillar | Slugs |
|---|---|
| fundamentals | `mise-en-place`, `balancing-flavors` |
| techniques | `knife-cuts`, `sauteing`, `searing-and-deglazing` |
| methods | `heat-transfer`, `moist-vs-dry-heat` |
| ingredients | `salt`, `fats-and-oils` |
| science | `maillard-reaction`, `caramelization`, `starch-gelatinization` |
| tips | `knife-sharpening`, `cold-chain-food-safety` |

**Recipes (6):** `bechamel-sauce`, `persian-steamed-rice`, `perfect-boiled-eggs`, `roast-chicken`, `caramel-sauce`, `basic-vinaigrette`.

**Glossary (20):** میلارد، کاراملیزاسیون، دناتوراسیون، کواگولاسیون، ژلاتینیزاسیون، رتروگراداسیون، امولسیون، امولسیفایر، میز‌ان‌پلاس، هدایت حرارتی، همرفت، تابش، pH، اسیدیته، گلوتن، نشاسته، کلاژن، اسمز، تخمیر، شوک حرارتی.

**Paths (2):** `kitchen-basics`, `science-of-flavor`.