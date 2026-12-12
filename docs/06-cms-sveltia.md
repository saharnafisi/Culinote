# 06 · CMS (Sveltia)

## 1. Why Sveltia

| Requirement | Sveltia | Decap | Pages CMS | Tina | Keystatic |
|---|---|---|---|---|---|
| Works with `output: 'export'` | Yes | Yes | Yes (hosted) | No (needs Tina Cloud/server) | No (needs API routes) |
| Actively maintained | Yes (v5, 2026) | Barely | Minimally | Commercial | Yes |
| RTL / Persian UI | Yes | Weak | No | No | No |
| Single editor without OAuth server | Yes (PAT) | No | Yes | No | n/a |
| Self-hosted, no SaaS | Yes | Yes | No | No | Yes |

The decisive factors are static compatibility, active maintenance, and the personal-access-token login that removes the need for an OAuth proxy for a solo editor.

## 2. Placement

```
public/admin/index.html     ← loads the Sveltia bundle, mounts the CMS
public/admin/config.yml     ← collections, fields, backend, media
```

These are served as static files. They are **not** part of the Next.js build graph and must not import from `src/`.

## 3. Backend

| Setting | Value |
|---|---|
| `backend.name` | `github` |
| `backend.repo` | `OWNER/culinote` — replace `OWNER` with the repository owner before remote editing |
| `backend.branch` | `main` |
| `auth_methods` | `[token]` — token is the only method enabled |
| Auth (solo editor) | GitHub personal access token (fine-grained, `contents: write` on the repo only) |
| Auth (several editors) | If the token flow becomes impractical, deploy `sveltia-cms-auth` as a Cloudflare Worker, add `oauth` to `auth_methods`, and set `base_url` |
| `publish_mode` | `simple` (commit straight to `main`) — switch to `editorial_workflow` only if drafts-as-PR is wanted |
| `app_title` | `کولینوت` |
| Preview | `editor.preview: false` and `show_preview_links: false` |
| Bundle | `@sveltia/cms@5.6.2`, loaded from unpkg and pinned in `public/admin/index.html` |

Sveltia 5.6.2 has no `locale` option: the UI follows the browser locale. Do not add one to the config. There is also no `local_backend` option — it is ignored, not honoured. Local editing uses the browser's File System Access API instead; see §7.

**Security notes:** the token is stored in the editor's browser, never in the repo. Do not enable `editorial_workflow` while also having a branch-protection rule that the CMS bot cannot satisfy. The CMS has write access to the entire repo; treat editor accounts as trusted. Restricting `auth_methods` to `[token]` means no OAuth proxy is trusted even if one is later deployed by mistake.

## 4. Collections mapping

One collection per content type, each pointing at a directory from `docs/03-content-model.md`.

| Collection | Folder | Extension | Create | Identifier |
|---|---|---|---|---|
| Fundamentals | `content/fundamentals` | `.mdx` | Yes | `title` |
| Techniques | `content/techniques` | `.mdx` | Yes | `title` |
| Methods | `content/methods` | `.mdx` | Yes | `title` |
| Ingredients | `content/ingredients` | `.mdx` | Yes | `title` |
| Science | `content/science` | `.mdx` | Yes | `title` |
| Tips | `content/tips` | `.mdx` | Yes | `title` |
| Recipes | `content/recipes` | `.mdx` | Yes | `title` |
| Glossary | `content/glossary` | `.mdx` | Yes | `term` |
| Pages | `content/pages` | `.mdx` | No | `title` |
| Taxonomy | `content/taxonomy.yml` | `.yml` | No | — |

`format: frontmatter`, `extension: mdx`; both are supported by Sveltia 5.6.2 and verified against its config schema. The filename template is `{{fields.slug}}`, so a new entry is saved as `<slug>.mdx`. The directory does not carry the slug: routing reads the front-matter `slug`, so moving a file does not change its URL.

There is deliberately **no** Paths collection yet. `content/paths/` and its routes arrive in Milestone 2 (M2-16); adding an editor collection before the folder and the loader support exist would create documents the site silently ignores.

The `section` field is a hidden widget whose default is the collection's pillar. It is declared per collection, not shared, because a default that drifts from the folder fails schema validation at build time. All other article fields are one anchored YAML definition reused via aliases: editing an anchor changes all six pillars together. Keep the anchors when editing the config.

### Field widgets

| Front-matter field | Widget | Editor hints (Persian) |
|---|---|---|
| `title` | `string` | Articles 20–70 chars; recipes 5–70; pages 3–70; no trailing period |
| `slug` | `string` | Latin lowercase kebab-case, 3–80; filename and URL; **do not use the auto-slug widget** |
| `section` | `hidden` | Defaults to the collection's pillar; never shown |
| `summary` | `text` | 60–160 chars, plain text; used in listings and meta description |
| `level` | `select` | `beginner` / `intermediate` / `advanced` with Persian labels |
| `tags` | `list` of `string` | At least one; Persian; must match a canonical name in `content/taxonomy.yml` |
| `related` | `list` of `string` | IDs shaped `section/slug`, e.g. `science/maillard-reaction` |
| `references` | `list` of `object` | Sub-fields `title`, `author`, `year`, `url`; required for science, methods, techniques, ingredients |
| `cover` | `image` | `choose_url: false`; optional, but `coverAlt` becomes required if set |
| `coverAlt` | `string` | Alt text for screen readers; max 160 |
| `publishedAt` / `updatedAt` | `datetime` (`type: date`) | Gregorian picker; the site renders Jalali; a future `publishedAt` fails the build |
| `draft` | `boolean` | **Default `true` on create**, so nothing goes live by accident; existing published entries carry `draft: false` |
| `featured` | `boolean` | Default `false`; home page highlight |
| `order` | `number` | Optional; lower numbers first within a pillar |
| `seo.title` / `seo.description` | `string` / `text` | Optional; when filled, 30–60 and 80–160 chars respectively |
| Recipe extras | `select` / `string` / `number` / `list` | `category` and `difficulty` are selects; `serves` is a string; times are minutes; ingredients are groups → items; steps are `title`/`text`/`minutes`; `techniques` only accepts `techniques/<slug>` |
| Glossary extras | `string` / `text` / `list` | `term`, `aliases`, `definition` (80–220), `letter`, `seeAlso` (`glossary/<slug>`) |
| Page extras | `boolean` | `searchable` (default `false`) controls whether the page enters the search index |
| Taxonomy | `list` of `object` | `name`, optional Latin `id`, optional `synonyms`; order is display order |
| `body` | `markdown` | `modes: [raw]` — see §6 |

The CMS must mirror the Zod rules in `src/lib/schemas.ts`. Where a rule cannot be expressed in the widget (cover/coverAlt pairing, reference counts per pillar, taxonomy membership, duplicate tags), a Persian `hint` states it and the build fails loudly. `public/admin/config.yml` is checked against the Sveltia 5.6.2 JSON schema and against the Zod field sets; rerun that check when either side changes.

## 5. Media

| Setting | Value |
|---|---|
| `media_folder` | `public/images/uploads` |
| `public_folder` | `/images/uploads` |
| Recommended types | `jpg`, `png`, `webp`, `avif` (for raster figures) |
| Notes | The CMS does not convert formats; the image script handles optimization. Editors upload the largest reasonable original. |

Sveltia 5.6.2's default media library has no extension whitelist, so the allowed-types list is a convention and a hint, not an enforced rule. Do not add an `extensions` option that the config schema does not support.

### Media library

- One folder per collection is preferred for organization, but a single `uploads` folder is acceptable to keep the config short.
- File names are slugified by the CMS; do not rely on Persian file names.
- The hand-authored SVG diagrams in `public/images/` are not in the media library's upload folder. They stay in the repository: SVG is the source format here, not an upload.

## 6. Body editor and MDX

The `body` field uses the markdown widget with `modes: [raw]`, so the editor sees the MDX exactly as it is stored: front matter is edited through the form, the file body through the raw editor. Nothing is converted or escaped.

- Editors insert components by typing them; there is no visual component picker. The component inventory and copy-paste examples live in `docs/03-content-model.md` §11.
- A Persian editor-facing cheat sheet is planned as `docs/editor-guide-fa.md` (M3-17) and does not exist yet.
- The CMS preview panel is **disabled** (`editor.preview: false`): it renders Markdown, not MDX, so it would show components as raw text and mislead editors. Preview links are hidden for the same reason.
- Real preview = `npm run dev` while editing locally, or the deployed site after the commit.

## 7. Local development

There is no `npm run cms` script and no proxy server. Sveltia 5 ignores `local_backend` and does not support `decap-server`; the old Decap local-backend workflow is intentionally gone.

1. Run `npm run dev` and leave it running.
2. In a Chromium-based browser (Chrome, Edge, Brave), open `http://localhost:3000/admin/index.html`.
3. Click **Work with Local Repository** and select the repository root when the directory picker appears.
4. Edit content in the CMS. Saves write straight to the working tree; the dev server re-renders. Commit with Git when the diff looks right.
5. To preview MDX components, open the dev site at `http://localhost:3000/` — not the CMS preview, which is disabled.

Requirements and limits:

- The local workflow uses the File System Access API, so it works **only in Chromium-based browsers**. Firefox and Safari are unsupported. In Brave, enable `brave://flags/#file-system-access-api` and relaunch.
- No authentication is needed for local-only work. The backend still has to be configured (`name`, `repo`), but the CMS never contacts GitHub in this mode; a dummy `repo` value is acceptable for local-only use. Set the real value before remote editing.
- The local workflow is not a config switch, so the committed production config is identical. The option only appears when the admin UI is served from localhost, and it still requires a human to pick a directory. Do not expose the dev server publicly.
- Git commits from the CMS (Settings → Developer → Commit Changes to Git) are optional and stay local until pushed.

## 8. Publishing workflow

`publish_mode: simple`: saves commit directly to `main`. There is no review branch.

1. Editor opens `/admin/`, authenticates with a token (remote) or opens the local repository (local).
2. Chooses the collection (e.g. Science) → "New".
3. Fills front matter; `draft` starts as `true`.
4. Writes the body; adds tags, related ids, references.
5. Saves. In remote mode the commit lands on `main`; CI builds it. In local mode nothing leaves the working tree until the editor commits and pushes.
6. If the build fails on validation, the editor fixes the flagged field — the error names the file and field.
7. Sets `draft: false`, saves again, and the article publishes on the next build.

Because `draft: true` only prevents a build, a half-written entry can still be committed. That is deliberate: the alternative is losing work when a browser tab closes. The build is the gate, not the CMS.

## 9. Validation checklist for the CMS

Static checks that pass today:

- [x] Config parses as YAML and validates against the Sveltia 5.6.2 `CmsConfig` JSON schema
- [x] Every collection's field names and validation patterns match `src/lib/schemas.ts`
- [x] `slug` is a plain string, never auto-generated
- [x] `draft` defaults to `true` on create; every existing published entry sets `draft: false`
- [x] Preview pane and preview links are disabled
- [x] The production config contains no local-backend flag and no `locale` option

Still requires a human session in Chromium (with a GitHub token for remote, or a directory pick for local):

- [ ] Every documented field is editable
- [ ] Persian hints render on every field an editor might misuse
- [ ] Media uploads land in the right folder and render on the site
- [ ] Creating, editing and deleting a document leaves the repo consistent
- [ ] A deliberately invalid document is rejected by the build with a readable message
- [ ] Auth works from the deployed URL, not only localhost — **unverified: no deploy target yet**

## 10. Editor guide (M3-17, not written yet)

Short Persian document covering: logging in, creating an article, required fields, adding an image, using components, publishing, and what to do when the build fails. Store as `docs/editor-guide-fa.md`. It is intentionally out of scope for M1; `docs/06-cms-sveltia.md` §7 is the technical reference until then.
