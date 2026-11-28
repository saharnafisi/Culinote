import { expect, test } from '@playwright/test';

/**
 * Routes delivered by later M1 workstreams (B–F). The shell links to them from
 * day one, so Next prefetches them and logs a 404 until they exist. Any 404
 * outside this list — an asset, a chunk, a font — fails the test.
 */
const PENDING_ROUTES = [
  '/fundamentals',
  '/techniques',
  '/methods',
  '/ingredients',
  '/science',
  '/tips',
  '/recipes',
  '/glossary',
  '/search',
  '/about',
  '/contact',
  '/privacy',
];

function isPendingRoute(url: string): boolean {
  const { pathname } = new URL(url);
  return PENDING_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

test('home renders Persian RTL and the theme toggle persists', async ({ page }) => {
  const consoleErrors: string[] = [];
  const unexpected404: string[] = [];

  page.on('console', (message) => {
    // Resource 404s are checked precisely below; keep React/hydration errors.
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) {
      consoleErrors.push(message.text());
    }
  });
  page.on('response', (response) => {
    if (response.status() === 404 && !isPendingRoute(response.url())) {
      unexpected404.push(response.url());
    }
  });

  const response = await page.goto('/');
  expect(response?.status()).toBe(200);

  await expect(page.locator('html')).toHaveAttribute('lang', 'fa');
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('کولینوت');
  await expect(page.getByRole('navigation', { name: 'ناوبری اصلی' }).first()).toBeVisible();

  // Two clicks always land on the explicit dark choice, whatever the system theme is.
  const toggle = page.getByRole('button', { name: 'تغییر پوسته' });
  await toggle.click();
  await toggle.click();
  await expect(page.locator('html')).toHaveClass(/dark/);

  await page.reload();
  await expect(page.locator('html')).toHaveClass(/dark/);

  expect(consoleErrors).toEqual([]);
  expect(unexpected404).toEqual([]);
});

test('skip link is the first keyboard target', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'رفتن به محتوای اصلی' })).toBeFocused();
});
