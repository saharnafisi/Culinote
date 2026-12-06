# Culinote · کولینوت

A Persian-language, fully static reference site for cooking fundamentals — techniques, ingredient knowledge, cooking methods, professional tips, and culinary science — with recipes, a glossary, and learning paths.

> **Status:** M1 Workstreams A–E are complete: foundation, content pipeline and templates, the real home page, search, metadata, structured data, sitemap, robots, feed, and the static OG image all export from `out/`. The seed corpus remains a deliberate subset that exercises every template; launch content (Workstream F) and the CMS/deploy gate are next. Start with [`AGENTS.md`](./AGENTS.md) and [`docs/08-roadmap.md`](./docs/08-roadmap.md).

## What it is

Culinote is written for Persian-speaking cooks who want to understand *why* cooking works, not just collect recipes. It is a knowledge base first: every article is reference material that can be revisited, cited, and printed.

- **Language:** Persian (`fa`), right-to-left
- **Rendering:** fully static export — no server, no database at runtime
- **Content:** MDX files in `content/`, edited through a git-based CMS
- **CMS:** Sveltia CMS (browser-only, commits directly to the repository)

## Documentation index

| Document | Contents |
|---|---|
| [`docs/01-product-requirements.md`](./docs/01-product-requirements.md) | Vision, audience, scope, requirements, success criteria |
| [`docs/02-architecture.md`](./docs/02-architecture.md) | Stack, routing, data flow, decision log |
| [`docs/03-content-model.md`](./docs/03-content-model.md) | Collections, schemas, taxonomy, MDX components, seed plan |
| [`docs/04-design-system.md`](./docs/04-design-system.md) | Visual direction, tokens, typography, RTL and print rules |
| [`docs/05-persian-editorial-guide.md`](./docs/05-persian-editorial-guide.md) | Voice, orthography, terminology, article templates |
| [`docs/06-cms-sveltia.md`](./docs/06-cms-sveltia.md) | CMS collections, authentication, editor workflow |
| [`docs/07-quality-seo-a11y.md`](./docs/07-quality-seo-a11y.md) | Metadata, structured data, accessibility, testing |
| [`docs/08-roadmap.md`](./docs/08-roadmap.md) | Phased implementation plan with acceptance criteria |
| [`docs/09-engineering-standards.md`](./docs/09-engineering-standards.md) | Coding conventions, git workflow, dependency policy |
| [`docs/10-implementation-plan.md`](./docs/10-implementation-plan.md) | Three-milestone plan with agent-sized subtasks and verify steps |

## Stack (planned)

Next.js App Router · TypeScript · Tailwind CSS v4 · MDX (`next-mdx-remote/rsc`) · Zod · MiniSearch · Vazirmatn · Sveltia CMS.

## Quick start

```bash
npm install
npx playwright install chromium   # once, for e2e
npm run dev          # rebuilds the search index, then http://localhost:3000
npm run build        # rebuilds the index, static export → out/
npm run preview      # serve the real static build
npm run index:search # rebuild public/search-index.json only
npm run cms          # Sveltia local backend at :8081 (Workstream G)
```

`npm run test:e2e` builds and serves the export before running Playwright. If the
Playwright browser CDN is unavailable, set `PLAYWRIGHT_CHANNEL=chrome` (or
`msedge`) to use an installed browser.

## Deploying

The build is host-agnostic: `npm run build` produces `out/`, which can be published to Cloudflare Pages, Netlify, GitHub Pages, or any static host. Set `NEXT_PUBLIC_SITE_URL` (and `NEXT_PUBLIC_BASE_PATH` for subpath hosting) at build time. See `docs/02-architecture.md`.

## License

Content and code licensing to be decided (see open questions in `docs/01-product-requirements.md`).