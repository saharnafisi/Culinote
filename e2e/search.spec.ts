import { expect, test } from '@playwright/test';

test('the search index is lazy and a Persian query finds the article', async ({ page }) => {
  const consoleErrors: string[] = [];
  const indexRequests: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().includes('Failed to load resource')) {
      consoleErrors.push(message.text());
    }
  });
  page.on('request', (request) => {
    if (request.url().includes('search-index.json')) indexRequests.push(request.url());
  });

  await page.goto('/');
  expect(indexRequests).toEqual([]);

  const response = await page.goto('/search');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('searchbox')).toBeVisible();
  await expect(page.getByText('نمایهٔ جست‌وجو در حال بارگذاری است…')).toBeHidden();

  await page.getByRole('searchbox').fill('میلارد');

  await expect(page).toHaveURL(/\/search\/?\?q=/);
  const results = page.getByRole('region', { name: 'نتایج جست‌وجو' });
  await expect(results).toBeVisible();
  await expect(results.locator('a[href="/science/maillard-reaction/"]')).toBeVisible();
  await expect(page.getByRole('status').first()).toContainText(/[۰-۹]+ نتیجه/);
  expect(indexRequests.length).toBe(1);
  expect(consoleErrors).toEqual([]);
});

test('search accepts ZWNJ-free and Persian-digit queries', async ({ page }) => {
  await page.goto('/search/?q=%D9%85%DB%8C%D8%B4%D9%88%D8%AF');

  const results = page.getByRole('region', { name: 'نتایج جست‌وجو' });
  await expect(results).toBeVisible();
  await expect(results.getByRole('link').first()).toBeVisible();

  await page.getByRole('searchbox').fill('۱۵۰');
  await expect(results.locator('a[href="/science/maillard-reaction/"]')).toBeVisible();
});

test('an empty query has a prompt and an unknown query has no results', async ({ page }) => {
  await page.goto('/search');
  await expect(page.getByText('چه چیزی می‌خواهید پیدا کنید؟')).toBeVisible();

  await page.getByRole('searchbox').fill('شکلات');
  await expect(page.getByText('برای این عبارت نتیجه‌ای پیدا نشد.')).toBeVisible();
  await expect(page.locator('.search-browse-link', { hasText: 'واژه‌نامه' })).toBeVisible();
});
