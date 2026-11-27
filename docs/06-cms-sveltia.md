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
| `backend.repo` | `OWNER/culinote` |
| `backend.branch` | `main` |
| `backend.base_url` | OAuth proxy URL — only when using the OAuth flow |
| Auth (solo editor) | GitHub personal access token (fine-grained, `contents: write` on the repo only) |
| Auth (several editors) | Deploy `sveltia-cms-auth` as a Cloudflare Worker; set `base_url` to it |
| `publish_mode` | `simple` (commit straight to `main`) — switch to `editorial_workflow` only if drafts-as-PR is wanted |
| `locale` | `fa` — if absent from the locale list, fall back to `en` and revisit |
| `local_backend` | `true` (development only) |

**Security notes:** the token is stored in the editor's browser, never in the repo. Do not enable `editorial_workflow` while also having a branch-protection rule that the CMS bot cannot satisfy. The CMS has write access to the entire repo; treat editor accounts as trusted.

## 4. Collections mapping

One collection per content type, each pointing at a directory from `docs/03-content-model.md`.

| Collection | Folder | Extension | Create | Identifier |
|---|---|---|---|---|
| Fundamentals | `content/fundamentals` | `.mdx` | Yes | `{{slug}}` |
| Techniques | `content/techniques` | `.mdx` | Yes | `{{slug}}` |
| Methods | `content/methods` | `.mdx` | Yes | `{{slug}}` |
| Ingredients | `content/ingredients` | `.mdx` | Yes | `{{slug}}` |
| Science | `content/science` | `.mdx` | Yes | `{{slug}}` |
| Tips | `content/tips` | `.mdx` | Yes | `{{slug}}` |
| Recipes | `content/recipes` | `.mdx` | Yes | `{{slug}}` |
| Glossary | `content/glossary` | `.mdx` | Yes | `{{slug}}` |
| Paths | `content/paths` | `.mdx` | Yes | `{{slug}}` |
| Pages | `content/pages` | `.mdx` | No | `{{slug}}` |

`format: frontmatter`, `extension: mdx`. Verify both against the current Sveltia docs in Phase 5 — if `mdx` is unsupported, fall back to `md` for the body and keep the `.mdx` files by documenting a manual rename step (this fallback is a last resort; prefer native support).

### Field widgets

| Front-matter field | Widget | Editor hints (Persian) |
|---|---|---|
| `title` | `string` | «عنوان ۲۰ تا ۷۰ نویسه؛ بدون نقطه پایانی» |
| `slug` | `string` | «فقط حروف لاتین کوچک و خط تیره؛ پس از انتشار تغییر ندهید» — **do not use the auto-slug widget** |
| `summary` | `text` | «۶۰ تا ۱۶۰ نویسه؛ در نتایج جستو‌جو نمایش داده می‌شود» |
| `level` | `select` | beginner / intermediate / advanced with Persian labels |
| `tags` | `list` of `string` | «هر تگ باید در فهرست تاکسونومی وجود داشته باشد» |
| `related` | `list` of `string` | «شناسه به شکل بخش/نامک، مثل science/maillard-reaction» |
| `references` | `list` of `object` | sub-fields `title`, `author`, `year`, `url` |
| `cover` | `image` | `choose_url: false` |
| `coverAlt` | `string` | «توصیف تصویر برای صفحه‌خوان؛ الزامی» |
| `featured` | `boolean` | default `false` |
| `order` | `number` | optional |
| `publishedAt` / `updatedAt` | `datetime` (date only) | date picker is Gregorian; the site renders Jalali |
| `draft` | `boolean` | default `true` on create, so nothing goes live by accident |
| `seo.title` / `seo.description` | `string` / `text` | optional overrides |
| Recipe extras | `string`/`number`/`list` per `docs/03-content-model.md` | `category` and `difficulty` are `select`s |
| `body` | `markdown` | see §6 |

The CMS must mirror the Zod rules. Where a rule cannot be expressed in the widget, add a `hint` and rely on the build failing loudly.

## 5. Media

| Setting | Value |
|---|---|
| `media_folder` | `public/images/uploads` |
| `public_folder` | `/images/uploads` |
| Allowed types | `jpg`, `png`, `webp`, `avif` |
| Notes | The CMS does not convert formats; the image script handles optimization. Editors upload the largest reasonable original. |

### Media library

- One folder per collection is preferred for organization, but a single `uploads` folder is acceptable to keep the config short.
- File names are slugified by the CMS; do not rely on Persian file names.

## 6. Body editor and MDX

The markdown widget edits the MDX body as plain markdown plus MDX components.

- Editors insert components by typing them; there is no visual component picker.
- Provide an editor-facing cheat sheet (Persian) listing every component in `docs/03-content-model.md` §11 with a copy-paste example.
- The CMS preview panel must be **disabled** — it renders Markdown, not MDX, so it would show components as raw text and mislead editors.
- Real preview = the deployed site after the commit, or `npm run dev` with `local_backend` for technical editors.

## 7. Local development

1. Run `npm run cms` (a Decap-compatible local proxy on `:8081`).
2. Run `npm run dev`.
3. Open `/admin/` — with `local_backend: true` the CMS reads and writes the local filesystem without authentication.
4. Verify the Next.js dev server picks up content changes.

Local mode must never be enabled in the config committed for production; gate it by a build-time variable or keep the local override in a separate config file.

## 8. Editorial workflow

1. Editor opens `/admin/`, authenticates with a token.
2. Chooses the collection (e.g. Science) → "New".
3. Fills front matter; `draft` starts as `true`.
4. Writes the body; adds tags, related ids, references.
5. Saves. The commit lands on `main`; the CI build runs.
6. If the build fails on validation, the editor fixes the flagged field — the error names the file and field.
7. Sets `draft: false`, saves again, and the article publishes on the next build.

## 9. Validation checklist for the CMS

- [ ] Every documented field is editable
- [ ] Persian hints on every field an editor might misuse
- [ ] `slug` is a plain string, never auto-generated
- [ ] `draft` defaults to `true`
- [ ] Media uploads land in the right folder and render on the site
- [ ] Creating and deleting a document leaves the repo consistent
- [ ] A deliberately invalid document is rejected by the build with a readable message
- [ ] No preview pane
- [ ] Auth works from the deployed URL (not only localhost)

## 10. Editor guide (to be written in Phase 5)

Short Persian document covering: logging in, creating an article, required fields, adding an image, using components, publishing, and what to do when the build fails. Store as `docs/editor-guide-fa.md`.
