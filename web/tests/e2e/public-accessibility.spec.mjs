import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('@a11y public home has no critical or serious axe violations', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('main')).toBeVisible();
  const result = await new AxeBuilder({ page }).analyze();
  expect(result.violations.filter((v) => ['critical', 'serious'].includes(v.impact)),
    JSON.stringify(result.violations, null, 2)).toEqual([]);
});

test('anonymous leadership entry is denied without a session', async ({ page }) => {
  await page.goto('/founder');
  await expect(page).not.toHaveURL(/\/founder\/?$/);
});

test('signed-out invite opens for client session setup while staff routes still require login', async ({ page, request }) => {
  const response = await page.goto('/management/invite');
  expect(response?.status()).toBe(200);
  expect(response?.headers()['cache-control']).toContain('no-store');
  await expect(page.getByRole('heading', { name: /join the himalayan horizon team|टीम में शामिल हों/i })).toBeVisible();
  const dashboard = await request.get('/employee', { maxRedirects: 0 });
  expect(dashboard.status()).toBe(307);
  expect(dashboard.headers().location).toContain('/login?next=%2Femployee');
});

test('offline fallback is a static public page', async ({ request }) => {
  const offline = await request.get('/offline.html');
  expect(offline.status()).toBe(200);
  const body = await offline.text();
  expect(body).toContain('You are offline');
  expect(body).not.toContain('__next_f');
});

test('public and management layouts own different navigation', async ({ page }) => {
  const customerChrome = page.locator('header.topbar, footer.footer, nav.tabbar');
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(customerChrome).toHaveCount(3);
  await expect(page.locator('[data-portal="management"]')).toHaveCount(0);

  for (const path of ['/leadership', '/management/invite']) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await expect(page.locator('[data-portal="management"]')).toBeVisible();
    await expect(customerChrome).toHaveCount(0);
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(customerChrome).toHaveCount(0);
  }

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(customerChrome).toHaveCount(3);
});

test('fresh visitor sees the English homepage, not the error boundary', async ({ page }) => {
  const response = await page.goto('/', {waitUntil:'domcontentloaded'});
  expect(response?.status()).toBe(200);
  await expect(page.locator('html')).toHaveAttribute('lang','en');
  await expect(page.getByRole('heading',{name:'Ghumo Pahad',exact:true})).toBeVisible();
  await expect(page.getByText('Something went wrong',{exact:false})).toHaveCount(0);
});

test('homepage exposes customer reviews and four rolling month groups', async ({page})=>{
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await expect(page.getByRole('heading',{name:'Customer Reviews',exact:true})).toBeVisible();
  await expect(page.locator('#monthly-destinations [data-month]')).toHaveCount(4);
  await expect(page.locator('#monthly-destinations [data-current=true]')).toHaveCount(1);
});


test('public CMS and all six admin module APIs retain their authorization boundary', async ({request})=>{const response=await request.get('/api/homepage');expect(response.ok()).toBeTruthy();const body=await response.json();expect(Array.isArray(body.rows)).toBeTruthy();expect(body.layoutVersion).toMatch(/^[a-f0-9]{64}$/);for(const kind of ['gallery','banner','story','update','feature','location'])expect((await request.get('/api/admin/content/'+kind)).status()).toBe(401);expect((await request.get('/api/admin/media')).status()).toBe(401);});
