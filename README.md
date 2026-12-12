# Culinote · کولینوت

A Persian-language, fully static reference site for cooking fundamentals — techniques, ingredient knowledge, cooking methods, professional tips, and culinary science — with recipes, a glossary, and learning paths.

> **Status:** M1 Workstreams A–F are complete: foundation, content pipeline and templates, the real home page, search, metadata, structured data, sitemap, robots, feed, the static OG image, launch content, and the CMS configuration. CI builds and exports the site. There is no deploy target yet, so the live-URL checks in the production gate are recorded as unverified. Start with [`AGENTS.md`](./AGENTS.md) and [`docs/08-roadmap.md`](./docs/08-roadmap.md).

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

## Stack

Next.js App Router · TypeScript · Tailwind CSS v4 · MDX (`next-mdx-remote/rsc`) · Zod · MiniSearch · Vazirmatn · Sveltia CMS.

## Quick start

```bash
npm install
npx playwright install chromium   # once, for e2e
npm run dev          # rebuilds the search index, then http://localhost:3000
npm run build        # rebuilds the index, static export → out/
npm run preview      # serve the real static build at http://localhost:4173
npm run index:search # rebuild public/search-index.json only
```

There is no `npm run cms`: Sveltia 5 has no proxy backend. To edit content locally,
run `npm run dev`, open `http://localhost:3000/admin/index.html` in a
Chromium-based browser, and choose **Work with Local Repository**. See
`docs/06-cms-sveltia.md` §7.

`npm run test:e2e` builds and serves the export before running Playwright. If the
Playwright browser CDN is unavailable, set `PLAYWRIGHT_CHANNEL=chrome` (or
`msedge`) to use an installed browser.

## Deploying

The build is host-agnostic: `npm run build` produces `out/`, which can be published to Cloudflare Pages, Netlify, GitHub Pages, or any static host. Two build-time variables control the result:

| Variable | Purpose | Examples |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical **origin**, no trailing slash and no path. Used by metadata, sitemap, robots, feed, and search | `https://culinote.example`, `https://user.github.io` |
| `NEXT_PUBLIC_BASE_PATH` | Subpath prefix, leading slash, no trailing slash. Empty or unset for root hosting | `/culinote` |

They must agree with where the files are served, because the same value is applied both by `next.config.ts` (`basePath`, which rewrites asset and link URLs) and by `src/lib/site.ts` (absolute URLs in metadata and files):

- **Root hosting** (`https://culinote.example/`): set `NEXT_PUBLIC_SITE_URL=https://culinote.example` and leave `NEXT_PUBLIC_BASE_PATH` unset.
- **Project GitHub Pages** (`https://user.github.io/culinote/`): set `NEXT_PUBLIC_SITE_URL=https://user.github.io` and `NEXT_PUBLIC_BASE_PATH=/culinote`.
- Setting a base path without the matching origin, or an origin that includes the path, produces canonical URLs that point at the wrong place even though the pages load.

### CI

`.github/workflows/ci.yml` runs on every push to `main`, every pull request, and manually. It installs with `npm ci`, then runs `typecheck → lint → test → build`, asserts that `out/` contains `index.html`, `404.html`, `sitemap.xml`, `feed.xml`, and `search-index.json`, and uploads the whole export as the `culinote-out` artifact.

The workflow reads the two variables from **repository variables** (Settings → Secrets and variables → Actions → Variables), so no host is hard-coded:

```text
NEXT_PUBLIC_SITE_URL   = https://culinote.example
NEXT_PUBLIC_BASE_PATH  =            # empty for root hosting
```

If they are unset, the build falls back to `http://localhost:3000` and root hosting. That is correct for a local artifact but **wrong for a public deployment**: set the variables before publishing. A deploy job only needs to download the artifact or run `npm run build` with the same variables.

There is no deploy workflow and no live URL yet. Deployment is deliberately host-agnostic until a host is chosen; the production gate has been run against `npm run preview` (`http://localhost:4173`) and the exported `out/`, not a public URL. The live-URL item in `docs/06-cms-sveltia.md` §9 and `docs/10-implementation-plan.md` M1-36 remains unverified.

### CMS

`public/admin/config.yml` still has the placeholder `repo: OWNER/culinote`. Replace `OWNER` with the GitHub account that owns the repository before using the CMS against the remote repository. Local editing works without changing it (see `docs/06-cms-sveltia.md` §7).

## License

Content and code licensing to be decided (see open questions in `docs/01-product-requirements.md`).