import { readFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';

/**
 * Production gate, browser half (`docs/10-implementation-plan.md` §3, items
 * 4–7). Runs against the exported `out/` served by `npm run preview`; the
 * Playwright `webServer` builds and serves the real export first.
 *
 * Screenshots are written to `test-results/gate/` for the milestone record.
 */

const WIDTHS = [360, 768, 1280] as const;
const THEMES = ['light', 'dark'] as const;

const TEMPLATES: readonly { name: string; path: string }[] = [
  { name: 'home', path: '/' },
  { name: 'pillar', path: '/science/' },
  { name: 'article', path: '/science/maillard-reaction/' },
  { name: 'recipe', path: '/recipes/bechamel-sauce/' },
  { name: 'glossary-index', path: '/glossary/' },
  { name: 'glossary-term', path: '/glossary/emulsion/' },
  { name: 'page', path: '/about/' },
  { name: 'search', path: '/search/' },
  { name: 'not-found', path: '/definitely-not-a-page/' },
];

const SHOT_DIR = join(process.cwd(), 'test-results', 'gate');

async function setTheme(page: Page, theme: 'light' | 'dark'): Promise<void> {
  // Seeded through the page context, not `addInitScript`: an init script runs
  // on every navigation, so a reload would silently reapply the same theme and
  // make a persistence test pass for the wrong reason.
  await page.goto('/');
  await page.evaluate((value) => localStorage.setItem('theme', value), theme);
}

/** Relative luminance helpers for the contrast audit. */
const CONTRAST_PROBE = `(() => {
  function parse(color) {
    const m = color.match(/rgba?\\(([^)]+)\\)/);
    if (!m) return null;
    const parts = m[1].split(',').map((v) => parseFloat(v.trim()));
    return { r: parts[0], g: parts[1], b: parts[2], a: parts.length > 3 ? parts[3] : 1 };
  }
  function lum({ r, g, b }) {
    const f = (c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function effective(el) {
    let node = el;
    while (node) {
      const bg = parse(getComputedStyle(node).backgroundColor);
      if (bg && bg.a > 0.9) return bg;
      node = node.parentElement;
    }
    return { r: 255, g: 255, b: 255, a: 1 };
  }
  const failures = [];
  const nodes = document.querySelectorAll('p, li, a, h1, h2, h3, h4, span, td, th, label, button, summary');
  for (const el of nodes) {
    const text = (el.textContent || '').trim();
    if (!text) continue;
    if (el.closest('[aria-hidden="true"]')) continue;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) continue;
    const fg = parse(style.color);
    if (!fg) continue;
    const bg = effective(el);
    const l1 = lum(fg);
    const l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const size = parseFloat(style.fontSize);
    const bold = Number(style.fontWeight) >= 700;
    const large = size >= 24 || (bold && size >= 18.66);
    const required = large ? 3 : 4.5;
    if (ratio + 0.01 < required) {
      failures.push({
        text: text.slice(0, 40),
        tag: el.tagName.toLowerCase(),
        ratio: Math.round(ratio * 100) / 100,
        required,
        color: style.color,
      });
    }
  }
  return failures;
})()`;

test.describe('responsive RTL and theme pass', () => {
  test.describe.configure({ mode: 'parallel' });

  mkdirSync(SHOT_DIR, { recursive: true });

  for (const template of TEMPLATES) {
    test(`${template.name}: RTL at 360/768/1280 in light and dark`, async ({ page }) => {
      for (const theme of THEMES) {
        await setTheme(page, theme);
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          const response = await page.goto(template.path);
          // The 404 template is a real 404 response by design.
          expect(response?.status(), `${template.path} at ${width}`).toBe(
            template.name === 'not-found' ? 404 : 200,
          );

          const html = page.locator('html');
          await expect(html).toHaveAttribute('lang', 'fa');
          await expect(html).toHaveAttribute('dir', 'rtl');

          // No horizontal overflow: the document must not scroll sideways.
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          );
          expect(overflow, `horizontal overflow at ${width}px on ${template.path}`).toBeLessThanOrEqual(1);

          // Nothing may extend past the viewport inline-start/inline-end.
          const offscreen = await page.evaluate(() => {
            const bad: string[] = [];
            for (const el of document.querySelectorAll('main *')) {
              const rect = el.getBoundingClientRect();
              if (rect.width === 0 || rect.height === 0) continue;
              if (rect.right > window.innerWidth + 1 || rect.left < -1) {
                const tag = el.tagName.toLowerCase();
                if (tag === 'pre' || tag === 'code') continue;
                bad.push(`${tag}.${(el.className || '').toString().slice(0, 60)}`);
              }
            }
            return bad.slice(0, 5);
          });
          expect(offscreen, `elements outside the viewport at ${width}px`).toEqual([]);

          await page.screenshot({
            path: join(SHOT_DIR, `${template.name}-${theme}-${width}.png`),
            fullPage: true,
          });
        }
      }
    });
  }
});

test('theme toggle cycles light → dark → system and persists', async ({ page }) => {
  // Seed once before the first navigation. `addInitScript` must not be used
  // here: it re-runs on every navigation and would reset the choice on reload.
  await page.goto('/');
  await page.evaluate(() => localStorage.setItem('theme', 'light'));
  await page.reload();

  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await expect(html).not.toHaveClass(/\bdark\b/);

  await page.getByRole('button', { name: /پوسته/ }).first().click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(html).toHaveClass(/\bdark\b/);

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await expect(html).toHaveClass(/\bdark\b/);

  await page.getByRole('button', { name: /پوسته/ }).first().click();
  await expect(html).toHaveAttribute('data-theme', 'system');
});

test('text contrast meets 4.5:1 in both themes', async ({ page }) => {
  test.setTimeout(180_000);
  // Check the exported build only. `npm run preview` serves `out/` verbatim,
  // so what is measured here is what a host would serve.
  expect(process.env['PLAYWRIGHT_BASE_URL'] ?? '').not.toContain('3000');

  for (const theme of THEMES) {
    await setTheme(page, theme);
    for (const template of TEMPLATES) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(template.path);
      const failures = (await page.evaluate(CONTRAST_PROBE)) as unknown[];
      expect(failures, `contrast failures on ${template.path} (${theme})`).toEqual([]);
    }
  }
});

test('keyboard: skip link, focus visibility, and a full tab walk', async ({ page }) => {
  await page.goto('/science/maillard-reaction/');

  await page.keyboard.press('Tab');
  const skip = page.locator(':focus');
  await expect(skip).toHaveText(/رفتن به/);
  const outline = await skip.evaluate((el) => {
    const s = getComputedStyle(el);
    return { width: s.outlineWidth, style: s.outlineStyle };
  });
  expect(outline.style).not.toBe('none');

  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#/);
  const focusTarget = await page.evaluate(() => document.activeElement?.id ?? '');
  expect(focusTarget.length).toBeGreaterThan(0);

  // Walk the page: every focus stop must be a real control with a visible ring.
  const stops: string[] = [];
  for (let i = 0; i < 80; i += 1) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        text: (el.textContent || '').trim().slice(0, 30),
        outline: s.outlineStyle === 'none' && s.boxShadow === 'none' ? 'none' : 'visible',
      };
    });
    if (!info) break;
    stops.push(`${info.tag}:${info.outline}`);
    expect(info.outline, `focus ring on ${info.tag} "${info.text}"`).toBe('visible');
  }
  expect(stops.length).toBeGreaterThan(10);
});

test('landmarks and lang boundaries', async ({ page }) => {
  for (const template of TEMPLATES) {
    await page.goto(template.path);
    await expect(page.getByRole('banner')).toHaveCount(1);
    await expect(page.getByRole('contentinfo')).toHaveCount(1);
    await expect(page.locator('main')).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);

    // Latin inline terms must be marked as English and directionally isolated.
    const latin = page.locator('main [lang="en"]');
    const count = await latin.count();
    for (let i = 0; i < count; i += 1) {
      const el = latin.nth(i);
      const dir = await el.evaluate((node) => getComputedStyle(node).direction);
      expect(dir, `lang="en" element direction on ${template.path}`).toBe('ltr');
    }
  }
});

test('unknown routes render the 404 page from the export', async ({ page }) => {
  const response = await page.goto('/no-such-section/no-such-article/');
  expect(response?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('link', { name: /جست‌وجو/ }).first()).toBeVisible();
  const robots = await page.locator('meta[name="robots"]').getAttribute('content');
  expect(robots).toContain('noindex');
});

test('every exported route in the sitemap returns 200', async ({ page, request }) => {
  const xml = readFileSync(join(process.cwd(), 'out', 'sitemap.xml'), 'utf8');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]!);
  expect(urls.length).toBeGreaterThan(15);

  for (const url of urls) {
    const path = new URL(url).pathname;
    const response = await request.get(path);
    expect(response.status(), `sitemap entry ${path}`).toBe(200);

    const html = await response.text();
    expect(html, `canonical on ${path}`).toContain('<link rel="canonical"');
    expect(html, `title on ${path}`).toMatch(/<title>[^<]+<\/title>/);
  }
  await page.goto('/');
});
