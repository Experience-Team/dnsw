import { test, expect, SIZES, settle } from './helpers.js';
import { URL } from './experimental-helpers.js';
import { v2url, openGame, inGame, playNow } from './v2-helpers.js';

for (const width of [320, 390]) {
  test.describe(`Phone layout at ${width}px`, () => {
    test.use({ viewport: { width, height: SIZES[width] } });

    test('Phase 2 team names fit their cards', async ({ page }) => {
      await page.goto(URL);
      await page.getByText('Plan your 3rd half', { exact: true }).first().click();
      const cards = page.locator('.is-grouped .tp-card2');
      await expect(cards).toHaveCount(24);
      await settle(page);
      expect(await cards.evaluateAll(items => items.filter(card =>
        card.scrollHeight > card.clientHeight || card.scrollWidth > card.clientWidth
      ).map(card => card.getAttribute('aria-label')))).toEqual([]);
    });

    test('Version 2 header and invitation fit', async ({ page }) => {
      await page.goto(v2url('hifi'));
      await settle(page);
      const logo = await page.locator('#v2-bar .tp-logo').boundingBox();
      const settings = await page.locator('#tp-dev-set').boundingBox();
      const nav = await page.locator('#tp-cap').boundingBox();
      expect(logo.x + logo.width).toBeLessThanOrEqual(settings.x);
      expect(settings.x + settings.width).toBeLessThanOrEqual(nav.x);
      expect(nav.x + nav.width).toBeLessThanOrEqual(width);
      await openGame(page, 'Wales');
      await page.setViewportSize({ width, height: SIZES[width] });
      const button = inGame(page).locator('#dg-share');
      await expect(button).toBeVisible();
      expect(await button.evaluate(async el => {
        await document.fonts.ready;
        const box = el.getBoundingClientRect();
        return [...el.children].every(child => {
          const rect = child.getBoundingClientRect();
          return rect.left >= box.left && rect.right <= box.right;
        });
      })).toBe(true);
    });
  });
}

test('Version 2 hand leaves room for New Zealand on two lines', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: SIZES[390] });
  await page.goto(v2url('hifi'));
  await playNow(page).click();
  const name = page.locator('#v2-ob .tp-card2-name').filter({ hasText: 'New Zealand' });
  await expect(name).toBeVisible();
  await settle(page);
  expect(await name.evaluate(el => el.offsetHeight / parseFloat(getComputedStyle(el).lineHeight))).toBeGreaterThan(1.5);
});
