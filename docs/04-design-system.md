# 04 · Design System

## 1. Direction

**Warm editorial.** The site should feel like a well-made cookbook: paper-toned surfaces, a deep warm ink for text, one confident terracotta accent, and a saffron secondary used sparingly for emphasis and data. Generous margins, long-form measure, quiet borders. Nothing glossy, nothing playful, no gradients except where they carry meaning.

Design values, in priority order:

1. **Legibility** — the body text is the product. Nothing competes with it.
2. **Calm** — no animations on scroll, no decorative motion, no busy chrome.
3. **Structure** — clear hierarchy through type scale and space, not color or borders.
4. **Warmth** — paper and terracotta, not clinical grays.

## 2. Color tokens

Semantic tokens only. Components must never reference a raw hex value.

### Light

| Token | Value | Use |
|---|---|---|
| `--bg` | `#FBF7F1` | Page background (cream paper) |
| `--surface` | `#FFFFFF` | Cards, elevated blocks |
| `--surface-muted` | `#F4EDE3` | Inline code, table stripes, wells |
| `--text` | `#241C16` | Body text (warm near-black) |
| `--text-muted` | `#6B5D52` | Secondary text, metadata |
| `--border` | `#E5D9CA` | Dividers, card outlines |
| `--accent` | `#AB4A25` | Links, primary actions (terracotta) |
| `--accent-hover` | `#8E3E20` | Hover/pressed |
| `--accent-soft` | `#F6E3D8` | Accent backgrounds, active nav |
| `--gold` | `#8A5C12` | Emphasis, "science" callout, difficulty badges |
| `--success` | `#3F6B4A` | Correct practice |
| `--danger` | `#9B3226` | Warning callout |

### Dark

| Token | Value |
|---|---|
| `--bg` | `#15100D` |
| `--surface` | `#1E1713` |
| `--surface-muted` | `#271E19` |
| `--text` | `#F3EBE1` |
| `--text-muted` | `#B5A392` |
| `--border` | `#342820` |
| `--accent` | `#E07C52` |
| `--accent-hover` | `#EE9470` |
| `--accent-soft` | `#3A2419` |
| `--gold` | `#E0A94A` |
| `--success` | `#7FB08C` |
| `--danger` | `#E58A78` |

Every text/background pair must clear 4.5:1; large display type may use 3:1. Verify before adding a token.

Run `npx tsx scripts/check-contrast.ts` after touching a colour token. It reads the tokens out of `src/styles/globals.css` and checks every pair the templates actually render, in both themes, so it cannot drift from what ships. Two light-theme tokens were darkened in M1 to meet the rule: `--accent` `#B4502A` → `#AB4A25` (was 4.10:1 on `--accent-soft` and 4.38:1 on `--surface-muted`) and `--gold` `#A9721A` → `#8A5C12` (was 3.85:1 on `--bg`). The level badge uses `--accent-hover` for its text on `--accent-soft`.

## 3. Typography

**Families**

- Body / UI: **Vazirmatn** (OFL), variable, self-hosted. One variable file, `Vazirmatn-Variable.woff2`.
- Display headings: **Noto Naskh Arabic** (OFL), self-hosted, weights 600 and 700. Chosen in Phase 0 over **Gandom** (OFL) because Gandom's project is discontinued and archived (2022), which makes it a maintenance risk; Noto Naskh Arabic is actively maintained, shapes Persian correctly, and covers the two display weights the scale uses.
- Code / Latin inline: the same Vazirmatn file serves Latin text; code uses the system monospace stack (`--font-mono`).
- Font files and their OFL licences live in `src/styles/fonts/`. They are loaded with `next/font/local` (`src/lib/fonts.ts`), exposed as `--font-vazirmatn` and `--font-noto-naskh-arabic`.

**Scale** (fluid, `clamp`)

| Role | Size | Weight | Line height |
|---|---|---|---|
| Display | 2.6 → 3.4 rem | 700 | 1.35 |
| H1 | 2.0 → 2.6 rem | 700 | 1.4 |
| H2 | 1.5 → 1.85 rem | 600 | 1.5 |
| H3 | 1.2 → 1.4 rem | 600 | 1.6 |
| Body | 1.05 → 1.15 rem | 400 | **1.9** |
| Small | 0.875 rem | 400 | 1.7 |
| Caption | 0.8 rem | 400 | 1.6 |

Rules:

- Body line-height ≥ 1.85. Persian needs more vertical air than Latin.
- **Never apply negative letter-spacing.** It breaks Persian joining behaviour.
- Body measure: 60–72 characters, `max-width: 68ch` on article prose.
- Paragraph spacing ≥ 1.2em; do not indent paragraphs.
- Bold for emphasis only; no italics on Persian text (synthetic oblique is illegible).
- Headings do not end with a period; no punctuation at all is preferred.

## 4. Space, radius, elevation

- Spacing scale: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 px (Tailwind default steps).
- Vertical rhythm: section gaps 64–96 px on desktop, 40–48 px on mobile.
- Radius: `sm 6px`, `md 10px`, `lg 16px`, `full 9999px`. Cards use `md`.
- Borders: 1 px `--border`; prefer a border over a shadow.
- Shadow: only for overlays and the sticky header on scroll; subtle, warm-tinted, never black.

## 5. Layout

| Breakpoint | Width | Behaviour |
|---|---|---|
| base | < 640 | Single column, 16 px gutter |
| `sm` | 640 | Single column, 20 px gutter |
| `md` | 768 | Two-column card grids |
| `lg` | 1024 | Article layout: sticky TOC + prose |
| `xl` | 1280 | Max content width |

- Page container: `max-width: 1200px`, centered.
- Prose container: `max-width: 68ch`, never centered inside a full-width section without alignment to the reading column.
- Sticky elements: header (all sizes), article TOC (lg+ only).
- **All horizontal spacing uses logical utilities** (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`).

## 6. RTL rules (enforced)

1. `html` carries `lang="fa" dir="rtl"`. No per-page override.
2. Use only logical utilities. `left`/`right`/`text-left`/`text-right` are forbidden; if an exception is unavoidable it must be documented in a code comment and mirrored.
3. Directional icons (arrows, chevrons, back/next) mirror: `rtl:-scale-x-100`.
4. Non-directional icons (search, menu, close) do not mirror.
5. Code blocks, URLs, and file paths: `dir="ltr"` + `text-align: start` + inline-start alignment, with a scroll container.
6. Inline Latin terms inside Persian text: wrap in `<span lang="en" dir="ltr">`. The renderer's typography rules handle common cases, but authors and components must not skip this for multi-word English.
7. Lists, blockquotes, and table alignment use `text-start`; numeric columns in `<DataTable>` align to the start, not the right.
8. Progress bars and breadcrumbs flow start → end.
9. Form controls: labels before inputs in DOM order, which places them on the right visually.
10. Scrollbars, focus rings, and underlines follow the writing direction without manual offsets.

## 7. Component inventory

**Must exist by end of Phase 3:** Header (with nav, theme toggle, search entry), Footer, Breadcrumbs, ArticleHeader, Prose wrapper, TableOfContents, ArticleCard, SectionCard, RecipeCard, Tag, LevelBadge, Pill (difficulty/category), Pagination (listing pages), SearchInput, SearchResults, EmptyState, Callout, Steps/Step, DataTable, Figure, PullQuote, DoDont, KeyTakeaways, ScienceBox, GlossaryTerm tooltip/link, PathStepList, PrevNext.

**Deferred:** Command palette, reading progress bar, share buttons, print button (print via browser is enough).

Each component needs: default, hover/focus, dark variant, RTL screenshot in the review, and no layout shift on load.

## 8. Motion

- Duration 150–250 ms, easing `ease-out`.
- Allowed: hover/focus transitions, theme switch, mobile menu, accordion (ScienceBox).
- Forbidden: entrance animations, scroll-triggered reveals, parallax, auto-playing motion.
- `prefers-reduced-motion: reduce` disables all transitions except color.

## 9. Dark mode

- Class-based: `class="dark"` on `<html>`.
- A blocking inline script in `<head>` reads `localStorage.theme`, falls back to `matchMedia('(prefers-color-scheme: dark)')`, and sets the class before first paint. No client component may set the theme class on mount.
- `color-scheme: dark` is set alongside the class so native controls follow.
- Toggle persists the choice; a third state ("system") is optional and, if added, is represented explicitly.
- Images are not inverted; ensure covers remain legible on `--surface`.

## 10. Print

Print is a first-class output — readers print technique sheets and recipe cards.

- `@media print`: hide header, footer, TOC sidebar, search, theme toggle, and all interactive controls.
- Backgrounds drop to white; text to black; borders to `#ccc`.
- Prose width becomes full page; font size 11–12 pt; line-height 1.6.
- Expand collapsed `<ScienceBox>` and `<Steps>` content.
- Show link URLs for external references in a `references` block.
- `break-inside: avoid` on figures, tables, callouts, and recipe steps.
- `break-after: avoid` on headings.
- A recipe prints with ingredients and steps on facing pages where possible.

## 11. Imagery

- Style: warm, natural light, shallow depth of field, honest (no plastic stock food).
- No text baked into images.
- Covers carry a subtle warm overlay in dark mode so white type stays legible.
- Alt text describes content and context, not the filename.

## 12. Accessibility (visual)

- Focus ring: 2 px `--accent` with 2 px offset, visible on every interactive element in both themes.
- Never remove an outline without a replacement.
- Minimum target size 44×44 px on touch.
- Body text minimum 16 px effective on mobile.
- Color is never the only carrier of meaning (difficulty badges also carry text).
- `:target` highlight for glossary anchors must not rely on color alone.