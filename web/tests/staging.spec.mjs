import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('signed-out visitors are sent to login on protected routes', async ({ request }) => {
  for (const route of ['/account', '/admin', '/partner', '/founder', '/ceo', '/co-founder', '/design-lab']) {
    const response = await request.get(route, { maxRedirects: 0 });
    expect(response.status(), route).toBe(307);
    expect(new URL(response.headers().location, response.url()).pathname, route).toBe('/login');
  }
});

test('offline page and install manifest are served', async ({ page, request }) => {
  await page.goto('/offline');
  await expect(page.locator('h1')).toBeVisible();
  const manifest = await request.get('/manifest.webmanifest');
  expect(manifest.ok()).toBe(true);
  expect((await manifest.json()).display).toBe('standalone');
  const worker = await request.get('/sw.js');
  expect(worker.headers()['cache-control']).toContain('no-store');
  expect(await worker.text()).toContain('design-lab');
});

test('installed worker serves a static offline fallback for a private navigation', async ({ page, context }) => {
  await page.goto('/offline');
  await page.evaluate(async () => {
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    await navigator.serviceWorker.ready;
  });
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.goto('/founder');
  await expect(page.getByRole('heading', { name: 'You’re offline' })).toBeVisible();
});

test('offline page fits the viewport', async ({ page }) => {
  await page.goto('/offline');
  await expect(page.locator('h1')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('offline content has no serious accessibility violations', async ({ page }) => {
  await page.goto('/offline');
  const report = await new AxeBuilder({ page }).include('#main').analyze();
  expect(report.violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
});

test('Trip Planner gives the current location button an accessible name', async ({ page }) => {
  await page.goto('/plan');
  await expect(page.locator('.psearch-loc').first()).toHaveAccessibleName(/\S/);
});

test.describe('Founder Design Lab', () => {
  test.skip(!process.env.THH_FOUNDER_STORAGE_STATE, 'Requires a verified staging Founder AAL2 session.');
  test.use({ storageState: process.env.THH_FOUNDER_STORAGE_STATE });

  test('confirms sample seats and filters the management work queue', async ({ page }) => {
    const response = await page.goto('/design-lab');
    expect(response.headers()['cache-control']).toContain('no-store');
    await expect(page.getByRole('heading', { name: 'The Himalayan Horizon Design Lab' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Seat 1 · Unavailable' })).toBeDisabled();
    await page.getByRole('button', { name: 'Seat 2', exact: true }).click();
    await page.getByRole('button', { name: 'Preview confirmation' }).click();
    await expect(page.getByRole('dialog')).toContainText('Sample ID THH-29112026-0001');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).not.toBeVisible();
    await page.getByLabel('Search records').fill('CEO');
    await expect(page.getByRole('row')).toHaveCount(2);
  });

  test('validates an employee form on the server', async ({ page }) => {
    await page.goto('/design-lab');
    await page.getByRole('button', { name: 'Validate employee details' }).click();
    await expect(page.getByText('Enter at least two characters')).toBeVisible();
    await page.getByLabel('Employee name').fill('Sample employee');
    await page.getByLabel('Village office').selectOption('Surmoli');
    await page.getByRole('button', { name: 'Validate employee details' }).click();
    await expect(page.getByText('Sample details validated for Sample employee in Surmoli.')).toBeVisible();
  });
});
