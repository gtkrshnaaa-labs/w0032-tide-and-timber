const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const ROOT = path.resolve(__dirname, '../..');
const TRIPS = ['harbour-morning-paddle', 'sunset-estuary-drift', 'lighthouse-island-day', 'sea-stack-crossing', 'overnight-tide-camp', 'winter-swell-coaching'];
const POSTS = ['reading-the-tide-before-you-launch', 'what-fits-in-a-dry-bag', 'how-we-pick-a-crossing-window'];

async function imagesLoaded(page) {
  await page.evaluate(() => { document.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; }); });
  await expect.poll(() => page.$$eval('img', (imgs) => imgs.every((i) => i.complete && i.naturalWidth > 0)), { timeout: 7000 }).toBe(true);
}

test('home renders hero, featured trips, and loaded images', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.tt-hero__figure img')).toBeVisible();
  await expect(page.locator('.tt-featured .trip-card')).toHaveCount(3);
  await expect(page.locator('.tt-map__figure svg')).toBeVisible();
  await imagesLoaded(page);
  expect(errors).toEqual([]);
});

test('expedition search and difficulty filters update results and reset', async ({ page }) => {
  await page.goto('/pages/trips.html');
  await expect(page.locator('.trip-card')).toHaveCount(6);
  await page.locator('#trip-search').fill('zzz-no-trip');
  await expect(page.locator('#trip-empty')).toBeVisible();
  await expect(page.locator('#trip-count')).toContainText('Showing 0 of 6');
  await page.locator('[data-reset-trips]').click();
  await expect(page.locator('.trip-card:not([hidden])')).toHaveCount(6);
  await page.locator('[data-difficulty-filter="Intermediate"]').click();
  await expect(page.locator('.trip-card:not([hidden])')).toHaveCount(2);
  await expect(page.locator('[data-difficulty-filter="Intermediate"]')).toHaveAttribute('aria-pressed', 'true');
});

test('trip booking totals update with guests and extras', async ({ page }) => {
  await page.goto('/pages/trips/harbour-morning-paddle.html');
  await expect(page.locator('#booking-total')).toHaveText('$68');
  await page.locator('[data-guest-inc]').click();
  await expect(page.locator('#booking-total')).toHaveText('$136');
  await page.locator('[data-extra][data-price="15"]').check();
  await expect(page.locator('#booking-total')).toHaveText('$166');
  await expect(page.locator('#summary-guests')).toHaveText('2');
  await expect(page.locator('#summary-extras')).toContainText('Paddle and buoyancy kit');
});

test('trip booking validates fields and persists confirmation', async ({ page }) => {
  await page.goto('/pages/trips/harbour-morning-paddle.html');
  await page.locator('#booking-form button[type="submit"]').click();
  await expect(page.locator('#booking-confirmation')).toBeHidden();
  await page.locator('#booking-name').fill('Ada Paddler');
  await page.locator('#booking-email').fill('ada@example.com');
  await page.locator('[data-guest-inc]').click();
  await page.locator('[data-extra][data-price="8"]').check();
  await page.locator('#booking-form button[type="submit"]').click();
  await expect(page.locator('#booking-confirmation')).toBeVisible();
  await expect(page.locator('#booking-confirmation')).toContainText('Places held: TT-HAR-');
  await expect(page.locator('#booking-confirmation')).toContainText('Ada Paddler');
  await expect(page.locator('#booking-confirmation')).toContainText('$152');
  await page.reload();
  await expect(page.locator('#booking-confirmation')).toBeVisible();
  await expect(page.locator('#booking-confirmation')).toContainText('Ada Paddler');
});

test('packing checklist persists, updates progress, and clears', async ({ page }) => {
  await page.goto('/pages/prepare.html');
  await expect(page.locator('#pack-status')).toHaveText('0 / 8 packed');
  await page.locator('[data-pack-id="layer"]').check();
  await page.locator('[data-pack-id="bottle"]').check();
  await expect(page.locator('#pack-status')).toHaveText('2 / 8 packed');
  await page.reload();
  await expect(page.locator('[data-pack-id="layer"]')).toBeChecked();
  await expect(page.locator('#pack-status')).toHaveText('2 / 8 packed');
  await page.locator('[data-reset-pack]').click();
  await expect(page.locator('#pack-status')).toHaveText('0 / 8 packed');
});

test('field notes index and article render complete content', async ({ page }) => {
  await page.goto('/pages/field-notes.html');
  await expect(page.locator('.note-card')).toHaveCount(3);
  await page.goto('/pages/field-notes/reading-the-tide-before-you-launch.html');
  await expect(page.locator('h1')).toHaveText('Reading the tide before you launch');
  await expect(page.locator('.note-prose p')).toHaveCount(2);
  await expect(page.locator('.note-quote')).toBeVisible();
  await expect(page.locator('.note-trip-card a.btn')).toHaveAttribute('href', 'pages/trips/harbour-morning-paddle.html');
});

test('routes page displays map, three corridors, and tide windows table', async ({ page }) => {
  await page.goto('/pages/routes.html');
  await expect(page.locator('.routes-map-card svg')).toBeVisible();
  await expect(page.locator('.route-card')).toHaveCount(3);
  await expect(page.locator('.tide-table tbody tr')).toHaveCount(4);
});

test('all routes render and internal links resolve', async ({ page }) => {
  const routes = ['index.html', 'pages/trips.html', 'pages/routes.html', 'pages/prepare.html', 'pages/field-notes.html', ...TRIPS.map((slug) => `pages/trips/${slug}.html`), ...POSTS.map((slug) => `pages/field-notes/${slug}.html`)];
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const route of routes) {
    await page.goto('/' + (route === 'index.html' ? '' : route));
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.title()).not.toBe('');
    await expect(page.locator('.site-footer a[href="https://github.com/gtkrshnaaa"]')).toBeVisible();
    const links = await page.$$eval('a[href]', (nodes) => nodes.map((n) => ({ raw: n.getAttribute('href'), absolute: n.href })));
    for (const link of links) {
      if (!link.raw || link.raw.startsWith('#') || link.raw.startsWith('mailto:')) continue;
      const resolved = new URL(link.absolute);
      if (resolved.origin !== new URL(page.url()).origin) continue;
      const local = path.join(ROOT, decodeURIComponent(resolved.pathname));
      expect(fs.existsSync(local), `broken link ${link.raw} on ${route}`).toBe(true);
    }
  }
  expect(errors).toEqual([]);
});

test('responsive layouts avoid overflow and load images', async ({ page }) => {
  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1280, height: 900 }]) {
    await page.setViewportSize(viewport);
    for (const route of ['/', '/pages/trips.html', '/pages/trips/harbour-morning-paddle.html', '/pages/prepare.html']) {
      await page.goto(route);
      await imagesLoaded(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `overflow on ${route} at ${viewport.width}px`).toBeLessThanOrEqual(1);
    }
  }
});

test('axe accessibility checks pass on key states', async ({ page }) => {
  const routes = ['/', '/pages/trips.html', '/pages/trips/harbour-morning-paddle.html', '/pages/routes.html', '/pages/prepare.html', '/pages/field-notes.html', '/pages/field-notes/reading-the-tide-before-you-launch.html'];
  for (const route of routes) {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
    expect(results.violations, `axe violations on ${route}: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
  }
  await page.goto('/pages/trips.html');
  await page.locator('#trip-search').fill('zzz-no-trip');
  let results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(results.violations, `axe empty state: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
  await page.goto('/pages/trips/harbour-morning-paddle.html');
  await page.locator('#booking-name').fill('Ada Paddler');
  await page.locator('#booking-email').fill('ada@example.com');
  await page.locator('#booking-form button[type="submit"]').click();
  results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
  expect(results.violations, `axe booking confirmation: ${JSON.stringify(results.violations.map((v) => v.id))}`).toEqual([]);
});
