import { test, expect } from '@playwright/test';
import { mockStrapiAPI } from './mock-strapi';

const TREK_SLUG = 'kedarkantha';
const MAX_RETRIES = 3;
const RETRY_DELAY = 2000;

async function waitForBookingTrigger(page: any, retries = MAX_RETRIES): Promise<any> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    const trigger = page.locator('.open-booking-trigger').first();
    const count = await trigger.count();
    if (count > 0) {
      return trigger;
    }
    if (attempt < retries) {
      await page.waitForTimeout(RETRY_DELAY);
      await page.reload();
      await page.waitForLoadState('networkidle');
    }
  }
  return page.locator('.open-booking-trigger').first();
}

async function gotoWithMock(page: any, url: string) {
  await mockStrapiAPI(page);
  await page.goto(url);
  await page.waitForLoadState('networkidle');
}

test.describe('Booking Workflow E2E', () => {
  test.beforeEach(async ({ page }) => {
    await gotoWithMock(page, `/treks/${TREK_SLUG}`);
  });

  test('1. Opens booking dialog from trek detail page', async ({ page }) => {
    // getStaticPaths prerenders one page per trek, so the page either serves
    // real content or the route 404s. A missing booking trigger is a failure,
    // not a branch to excuse: asserting on copy that does not exist would have
    // let this pass while the page was blank.
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();

    const dialog = page.locator('#booking-dialog');
    await expect(dialog).toBeVisible();

    // Assert the accessible name is the route, not a generic label: the trek
    // decides what is being reserved.
    await expect(dialog).toHaveAttribute('aria-labelledby', 'booking-dialog-title');
    await expect(page.locator('#booking-dialog-title')).toContainText('Kedarkantha');
  });

  test('2. Selecting a batch pre-fills dates in booking dialog', async ({ page }) => {
    const batchBtn = page.locator('.open-booking-trigger[data-dates]').first();
    await expect(batchBtn).toBeAttached();

    const dates = await batchBtn.getAttribute('data-dates');
    expect(dates).toBeTruthy();

    await batchBtn.click();

    const banner = page.locator('#selected-batch-banner');
    await expect(banner).toBeVisible();

    const dateText = page.locator('#selected-dates-text');
    await expect(dateText).toContainText(dates || '');
  });

  test('3. Phone input rejects numbers not starting with 6-9', async ({ page }) => {
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();
    await page.fill('#phone', '1234567890');

    const phoneValid = await page.evaluate(() => {
      const input = document.getElementById('phone') as HTMLInputElement;
      return input.validity.valid;
    });
    expect(phoneValid).toBe(false);
  });

  test('4. Phone input rejects non-numeric input', async ({ page }) => {
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();
    await page.fill('#phone', 'abcdefghij');

    const phoneValid = await page.evaluate(() => {
      const input = document.getElementById('phone') as HTMLInputElement;
      return input.validity.valid;
    });
    expect(phoneValid).toBe(false);
  });

  test('5. Phone input rejects 10-digit number starting with 5', async ({ page }) => {
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();
    await page.fill('#phone', '5876543210');

    const phoneValid = await page.evaluate(() => {
      const input = document.getElementById('phone') as HTMLInputElement;
      return input.validity.valid;
    });
    expect(phoneValid).toBe(false);
  });

  test('6. Group size respects min/max constraints', async ({ page }) => {
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();

    const groupInput = page.locator('#groupSize');
    const min = await groupInput.getAttribute('min');
    const max = await groupInput.getAttribute('max');
    expect(min).toBe('1');
    expect(max).toBe('15');
  });

  test('7. Honeypot field is hidden from visible users', async ({ page }) => {
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();

    const honeypot = page.locator('input[name="company"]');
    await expect(honeypot).toBeHidden();
    await expect(honeypot).toHaveAttribute('tabindex', '-1');
  });

  test('8. Booking dialog closes on backdrop click', async ({ page }) => {
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();

    const dialog = page.locator('#booking-dialog');
    await expect(dialog).toBeVisible();

    await page.mouse.click(10, 10);

    await expect(dialog).not.toBeVisible();
  });

  test('9. Booking dialog closes on close button', async ({ page }) => {
    const bookBtn = await waitForBookingTrigger(page);
    await expect(bookBtn.first()).toBeVisible();

    await bookBtn.click();

    const dialog = page.locator('#booking-dialog');
    await expect(dialog).toBeVisible();

    await page.click('#close-dialog-btn');

    await expect(dialog).not.toBeVisible();
  });

  test('10. Clear batch button removes batch selection', async ({ page }) => {
    // Must use a batch trigger: the sticky-rail button opens the dialog but
    // carries no batch, so no banner appears.
    const batchBtn = page.locator('.open-booking-trigger[data-dates]').first();
    await expect(batchBtn).toBeAttached();

    await batchBtn.click();

    const banner = page.locator('#selected-batch-banner');
    await expect(banner).toBeVisible();

    await page.click('#clear-batch-btn');

    await expect(banner).not.toBeVisible();
  });
});
