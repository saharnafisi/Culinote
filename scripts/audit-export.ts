/**
 * Audit the exported `out/` directory: internal links, titles, descriptions,
 * canonicals, and image dimensions. Dev-only helper for the production gate;
 * not part of the build. Usage: npx tsx scripts/audit-export.ts
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const OUT = 'out';

function walk(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

const htmlFiles = walk(OUT).filter((f) => f.endsWith('.html'));
const problems: string[] = [];
const seen = new Map<string, string[]>();

function attr(html: string, re: RegExp): string | undefined {
  const m = html.match(re);
  return m?.[1];
}

const basePath = process.env['NEXT_PUBLIC_BASE_PATH'] || '';

/**
 * The 404 shell is emitted as `404.html` plus `404/` and `_not-found/` copies;
 * all three are the same noindex page and share the home title by design.
 */
function is404Shell(rel: string): boolean {
  return rel === '404.html' || rel.startsWith('404/') || rel.startsWith('_not-found/');
}

for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8');
  const rel = relative(OUT, file).replace(/\\/g, '/');

  if (rel === 'admin/index.html') continue; // static CMS page, deliberately noindex

  const title = attr(html, /<title>([\s\S]*?)<\/title>/);
  const description = attr(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/);
  const noindex = /<meta name="robots" content="noindex/.test(html);

  if (!title) problems.push(`${rel}: missing <title>`);
  if (!noindex) {
    if (!description) problems.push(`${rel}: missing meta description`);
    if (!canonical) problems.push(`${rel}: missing canonical`);
  } else if (canonical) {
    problems.push(`${rel}: noindex page must not declare a canonical`);
  }

  if (!is404Shell(rel) && !noindex) {
    if (title) {
      const key = `title:${title}`;
      seen.set(key, [...(seen.get(key) ?? []), rel]);
    }
    if (description) {
      const key = `desc:${description}`;
      seen.set(key, [...(seen.get(key) ?? []), rel]);
    }
  }
  if (canonical) {
    const key = `canon:${canonical}`;
    seen.set(key, [...(seen.get(key) ?? []), rel]);
  }

  // hrefs
  const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]!);
  for (const href of hrefs) {
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http')) continue;
    let path = href.split('#')[0]!.split('?')[0]!;
    if (basePath && path.startsWith(basePath)) path = path.slice(basePath.length);
    if (!path.startsWith('/')) {
      problems.push(`${rel}: relative href ${href}`);
      continue;
    }
    const target = path.endsWith('/')
      ? join(OUT, path, 'index.html')
      : existsSync(join(OUT, path))
        ? join(OUT, path)
        : join(OUT, `${path}.html`);
    if (!existsSync(target)) problems.push(`${rel}: broken link ${href}`);
  }

  // images: every <img> needs alt and both dimensions
  for (const img of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = img[0];
    if (!/\balt="/.test(tag)) problems.push(`${rel}: <img> without alt → ${tag.slice(0, 120)}`);
    if (!/\bwidth="/.test(tag) || !/\bheight="/.test(tag)) {
      problems.push(`${rel}: <img> without dimensions → ${tag.slice(0, 160)}`);
    }
  }
}

for (const [key, files] of seen) {
  if (files.length > 1 && key.startsWith('title:')) problems.push(`duplicate ${key} → ${files.join(', ')}`);
}
for (const [key, files] of seen) {
  if (files.length > 1 && key.startsWith('desc:')) problems.push(`duplicate ${key} → ${files.join(', ')}`);
}
for (const [key, files] of seen) {
  if (files.length > 1 && key.startsWith('canon:')) problems.push(`duplicate ${key} → ${files.join(', ')}`);
}

console.log(`audited ${htmlFiles.length} html files`);
if (problems.length === 0) {
  console.log('OK: no broken internal links, no missing alt/dimensions, no duplicate title/description/canonical');
} else {
  console.log(`\n${problems.length} problem(s):`);
  for (const p of problems) console.log(' - ' + p);
  process.exitCode = 1;
}
