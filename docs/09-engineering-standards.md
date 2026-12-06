# 09 · Engineering Standards

## 1. Language policy

| Artifact | Language |
|---|---|
| Code, identifiers, comments | English |
| Documentation, commit messages, PR descriptions | English |
| User-visible strings | Persian |
| Content (`content/**`) | Persian |
| CMS field labels and hints | Persian |

Never put a Persian string in a component. UI strings live in `src/lib/strings.ts`, typed, so they can be audited in one place and later translated if that decision reverses.

## 2. Directory and naming

```
src/
  app/            route files only — no prose, no business logic
  components/
    layout/       header, footer, shell, containers
    mdx/          MDX-only components
    ui/           primitives (button, badge, card, callout)
  lib/            pure logic + data access
  styles/
scripts/          build-time scripts
```

- Files: `kebab-case.ts(x)`.
- Components: `PascalCase` export, default export only for route files.
- Hooks: `use-*.ts` exporting `useX`.
- Types: `PascalCase`; no `I` prefix.
- One exported concept per file. A file over ~200 lines is a signal to split.

## 3. TypeScript

- `strict: true`; `noUncheckedIndexedAccess: true`; `noImplicitOverride: true`.
- **No `any`.** Use `unknown` at boundaries and narrow with Zod.
- No non-null assertion (`!`) on content data; validate instead.
- Prefer `type` for data shapes, `interface` only for extendable contracts.
- Discriminated unions for section- and kind-specific data.
- Inferred return types for local functions; explicit for exported API.
- No enums — use `as const` objects plus union types.

## 4. React and Next.js

- **Server components by default.** `'use client'` only for components that need state, effects, or browser APIs, and as deep in the tree as possible.
- Never put `'use client'` on `app/layout.tsx` or any route file.
- Server components must not import client-only libraries.
- No `useEffect` for data that can be computed at build time.
- Keys are stable ids, never array indices for reorderable lists.
- No inline styles except for dynamic CSS custom properties.
- Route files stay thin: they call `lib/content.ts` and compose components. All data access goes through `lib/`.
- Every `generateStaticParams` must enumerate the complete set; never filter by environment in a way that changes the route set.

## 5. Tailwind

- Semantic tokens only (`bg-surface`, `text-muted`, `border-border`). Raw palette classes (`bg-stone-100`, `text-[#333]`) are forbidden.
- Logical properties only (`ps/pe/ms/me/start/end`). `left/right` utilities are forbidden.
- No `!important` except in print styles.
- No arbitrary values for spacing or colour; extend the theme if a value is genuinely missing.
- Variants are ordered: layout → spacing → typography → colour → state.
- Extract a component when a class string exceeds ~12 utilities or is repeated three times.

## 6. Data access

- `src/lib/content.ts` is the only module that touches the filesystem.
- Components receive typed objects; they never read files.
- All front matter is parsed through Zod at the boundary. Types are inferred from schemas — never hand-written duplicates.
- Reference resolution happens in the loader. A component must never resolve an id.
- Failures are loud: throw with `file • field • expected • received`.

## 7. Persian text utilities

- All normalization lives in `src/lib/normalize.ts`. No ad-hoc `.replace()` in components or plugins.
- Two distinct behaviours, never mixed:
  - **`normalizeForSearch`** — collapses ZWNJ, unifies yeh/kaf, strips diacritics and tatweel, folds digits.
  - **`normalizeForDisplay`** — fixes Arabic yeh/kaf only; preserves ZWNJ and every other character.
- Digit conversion is one-way (`toPersianDigits`) and never applied to attributes, URLs, dates stored in markup, or JSON-LD values.
- Date helpers return Jalali strings for display and ISO strings for structured data.
- Persian sorting uses `Intl.Collator('fa')`, not `<`/`>` on code points.

## 8. Errors and validation

- Build-time validation errors are the primary error surface: name the file, the field, and the rule.
- Runtime (client) errors are caught at the page boundary; there is no crash screen.
- No silent fallbacks that hide bad content (`title ?? slug` is a bug, not a convenience).
- Search index loading failure shows a retry and a link to browse by pillar.

## 9. Dependencies

Before adding a package, answer:

1. Can this be written in under 50 lines with no maintenance cost?
2. Does it ship more than the budget allows on an article page?
3. Is it actively maintained and permissively licensed?
4. Does it work in a static export?

Rejected by default: date libraries (use `Intl`), icon packs (import individual icons), animation libraries, UI kits, state managers, CSS-in-JS.

Every dependency addition needs a justification line in the commit and, if structural, a decision-log row in `docs/02-architecture.md` §8.

## 10. Environment and secrets

- `NEXT_PUBLIC_*` values are public by definition. Nothing secret may carry that prefix.
- `.env.local` is never committed. `.env.example` lists variable names with placeholder values.
- The CMS token is entered by the editor in the browser; it never enters the repo or a build artifact.
- No analytics or third-party script without an explicit decision.

## 11. Git

**Branches:** `main` is deployable. Work on `feat/<phase>-<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`.

**Commits:** Conventional Commits.

```
feat(content): add maillard reaction article
feat(glossary): link first occurrence of terms
fix(rtl): mirror next/prev chevrons
docs(agents): record D-12 search index format
chore(deps): add minisearch 7.x — build-time index search
```

Rules:

- One logical change per commit; a phase may be several commits.
- Code and content in separate commits.
- Never commit `out/`, `.next/`, `node_modules/`, or local env files.
- Do not rewrite published history.

## 12. Testing requirements by change type

| Change | Required |
|---|---|
| Any `lib/` function | Unit test including a Persian edge case |
| Content schema | Valid + invalid fixture test |
| MDX component | Render test in RTL, both themes |
| Route | Appears in `generateStaticParams`; e2e smoke |
| Glossary matcher | Full suite from `docs/07-quality-seo-a11y.md` §7 |
| CMS config | Manual walkthrough recorded in the phase report |

Tests must fail for the right reason. No skipped tests without a linked task id.

## 13. Documentation duties

Update in the same change when you alter:

- a front-matter field → `docs/03-content-model.md` **and** the CMS config
- a token, font, or layout rule → `docs/04-design-system.md`
- a route → `docs/02-architecture.md` §4
- a term with a preferred Persian form → `docs/05-persian-editorial-guide.md` §3
- a structural decision → decision log in `docs/02-architecture.md` §8

## 14. Agent operating rules

1. **Read before write.** Re-read the phase section of `docs/08-roadmap.md` and the documents relevant to the files you will touch.
2. **Announce the plan.** Before editing, list the task ids, the files, and the acceptance check.
3. **Smallest correct diff.** Do not reformat untouched files, rename unrelated symbols, or "improve" code outside the task.
4. **Stay in phase.** If you notice an issue in a later phase, record it under the phase's backlog — do not fix it now.
5. **Verify with the exported build**, not only the dev server. `output: 'export'` hides a class of bugs that dev mode does not.
6. **Stop on ambiguity.** Contradictory docs, unclear Persian wording, or a missing schema field → ask, do not invent.
7. **Never invent content or citations.** If a reference cannot be verified, leave it out and flag it.
8. **Report honestly.** If an exit condition is unmet, say so with the failing command output.

## 15. Prohibited patterns

- `output` changed away from `export`
- Any API route, middleware, server action, or `revalidate`
- A route without `generateStaticParams`
- `left/right` Tailwind utilities or `direction: ltr` on a layout wrapper
- Persian strings hard-coded in components
- `any`, `@ts-ignore`, `eslint-disable` without a written reason
- `dangerouslySetInnerHTML` outside the MDX renderer — two exceptions: the pre-paint theme bootstrap in `src/app/layout.tsx`, required by `docs/04-design-system.md` §9 so dark mode never flashes, and the JSON-LD script in `src/components/seo/json-ld.tsx` (D-17), which must be a `<script type="application/ld+json">` and escapes `<` in validated data
- Reading files outside `lib/content.ts`
- Fetching content at runtime
- Auto-slug from a Persian title
- Dynamic OG generation
- Tracking scripts, cookie banners, or chat widgets
- Committing generated output or secrets

## 16. Definition of done (repeat)

`typecheck` · `lint` · `test` · `build` · `preview` inspection · RTL check at three widths in both themes · keyboard pass · docs updated. Nothing in this project is "done" until the exported site has been looked at.