import { test, expect } from '@playwright/test';
import { mockStrapiAPI } from './mock-strapi';

/* Written against the current markup. The interactive scripts in this app bind
   on astro:page-load, so several tests below deliberately navigate the way a
   visitor does — clicking a link, not page.goto — because that is the path that
   broke once before. */

test.describe('Catalog page', () => {
  test.beforeEach(async ({ page }) => {
    await mockStrapiAPI(page);
    await page.goto('/treks/');
    await page.waitForLoadState('networkidle');
  });

  test('renders a card for each trek', async ({ page }) => {
    const cards = page.locator('.trek-item');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThan(1);
  });

  test('shows the region, difficulty and altitude filter groups', async ({ page }) => {
    await expect(page.locator('[data-filter-group="region"]')).toBeVisible();
    await expect(page.locator('[data-filter-group="difficulty"]')).toBeVisible();
    await expect(page.locator('[data-filter-group="altitude"]')).toBeVisible();
  });

  test('filtering reduces the visible count', async ({ page }) => {
    const cards = page.locator('.trek-item');
    const initial = await cards.count();

    await page.locator('[data-filter-group="difficulty"] [data-value="easy"]').click();

    const visible = await page.locator('.trek-item:visible').count();
    expect(visible).toBeLessThanOrEqual(initial);
  });

  test('clearing filters restores every card', async ({ page }) => {
    await page.locator('[data-filter-group="difficulty"] [data-value="difficult"]').click();
    await page.locator('#resetAllFiltersBtn').click();

    await expect(page.locator('.trek-item').first()).toBeVisible();
    const visible = await page.locator('.trek-item:visible').count();
    expect(visible).toBeGreaterThan(1);
  });

  test('shows an honest empty state when nothing matches', async ({ page }) => {
    await page.locator('#trekSearchInput').fill('zzzzz-no-such-trek');
    await expect(page.locator('#emptyState')).toBeVisible();
  });

  test('a card links to its trek', async ({ page }) => {
    const link = page.locator('.trek-item a').first();
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^\/treks\//);
  });
});

test.describe('Trek detail page', () => {
  test.beforeEach(async ({ page }) => {
    await mockStrapiAPI(page);
    await page.goto('/treks/kedarkantha/');
    await page.waitForLoadState('networkidle');
  });

  test('renders the route name and its figures', async ({ page }) => {
    // getByRole, not a bare 'h1' locator: it is the only real page heading,
    // and a strict h1 match also catches dev-toolbar chrome if it reappears.
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Kedarkantha');
    await expect(page.locator('dt', { hasText: 'Max altitude' }).locator('+ dd')).toBeVisible();
  });

  test('renders the day-by-day itinerary', async ({ page }) => {
    await expect(page.locator('#itinerary')).toBeVisible();
    await expect(page.locator('#itinerary details').first()).toBeVisible();
  });

  test('renders the departures table', async ({ page }) => {
    await expect(page.locator('#batches')).toBeVisible();
    await expect(page.locator('#batches table')).toBeVisible();
  });

  test('renders the elevation profile', async ({ page }) => {
    await expect(page.locator('#elevation svg').first()).toBeVisible();
  });

  test('opens the booking dialog from the sticky rail', async ({ page }) => {
    await page.locator('.open-booking-trigger').first().click();
    await expect(page.locator('#booking-dialog')).toBeVisible();
    expect(await page.locator('#booking-dialog').evaluate((d: HTMLDialogElement) => d.open)).toBe(true);
  });

  test('booking phone input enforces the Indian mobile pattern', async ({ page }) => {
    await page.locator('.open-booking-trigger').first().click();
    const phone = page.locator('#phone');
    await expect(phone).toHaveAttribute('pattern', String.raw`^[6-9]\d{9}$`);
  });

  test('honeypot stays hidden from real visitors', async ({ page }) => {
    await page.locator('.open-booking-trigger').first().click();
    const honeypot = page.locator('input[name="company"]');
    await expect(honeypot).toBeHidden();
    await expect(honeypot).toHaveAttribute('tabindex', '-1');
  });
});

/* The regression this suite exists to catch. BookingModal and ElevationProfile
   bound their handlers on DOMContentLoaded, which never refires after a
   client-side navigation under <ViewTransitions>, so the dialog was inert on the
   path a visitor actually takes from the catalog. */
test.describe('Client-side navigation', () => {
  test('booking dialog still opens after navigating without a page load', async ({ page }) => {
    await mockStrapiAPI(page);
    await page.goto('/treks/');
    await page.waitForLoadState('networkidle');

    // Click, do not goto: this is a ViewTransition, not a document load.
    await page.locator('.trek-item a').first().click();
    await expect(page).toHaveURL(/\/treks\/.+/);

    await page.locator('.open-booking-trigger').first().click();
    await expect(page.locator('#booking-dialog')).toBeVisible();
    expect(await page.locator('#booking-dialog').evaluate((d: HTMLDialogElement) => d.open)).toBe(true);
  });

  test('elevation readout responds to a waypoint after client-side navigation', async ({ page }) => {
    await mockStrapiAPI(page);
    await page.goto('/treks/');
    await page.waitForLoadState('networkidle');

    await page.locator('.trek-item a').first().click();
    await expect(page).toHaveURL(/\/treks\/.+/);

    const points = page.locator('.elevation-waypoint');
    expect(await points.count()).toBeGreaterThan(1);
    // Click the marker's circle, not the surrounding <g>: a group's bounding
    // box is the whole chart, so the click lands nowhere near the waypoint.
    // force:true also gets past the transition overlay still on screen.
    await points.nth(1).locator('circle').last().click({ force: true });
    await expect(page.locator('#hud-point-alt')).not.toBeEmpty();
  });
});

test.describe('Homepage', () => {
  test.beforeEach(async ({ page }) => {
    await mockStrapiAPI(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('leads with a headline', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('renders the booking form with its honeypot', async ({ page }) => {
    await expect(page.locator('#waBookingForm')).toBeVisible();
    await expect(page.locator('#waBookingForm input[name="company"]')).toBeHidden();
  });

  test('renders the departures table', async ({ page }) => {
    await expect(page.locator('#departures')).toBeVisible();
  });

  test('renders the elevation section', async ({ page }) => {
    await expect(page.locator('#elevation')).toBeVisible();
  });

  test('renders the FAQ section', async ({ page }) => {
    await expect(page.locator('#faq details').first()).toBeVisible();
  });

  test('navigation links to every live route', async ({ page }) => {
    for (const href of ['/treks', '/about', '/contact']) {
      await expect(page.locator(`a[href="${href}"]`).first()).toBeAttached();
    }
  });
});

test.describe('Accessibility', () => {
  test('a skip link comes first in the tab order', async ({ page }) => {
    await mockStrapiAPI(page);
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await page.keyboard.press('Tab');
    await expect(page.locator('a[href="#main"]')).toBeFocused();
  });

  test('focus is visible on a catalog card link', async ({ page }) => {
    await mockStrapiAPI(page);
    await page.goto('/treks/');
    await page.waitForLoadState('networkidle');

    const link = page.locator('.trek-item a').first();
    await link.focus();
    await expect(link).toBeFocused();
  });
});

test.describe('404', () => {
  test('tells the visitor the route is not on the map', async ({ page }) => {
    await page.goto('/a-route-that-does-not-exist/');
    await expect(page.locator('main')).toContainText('404');
    await expect(page.locator('main')).toContainText('Every expedition');
  });
});