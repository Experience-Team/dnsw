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
      // No word splits across two lines (24 Dec 2026): Australia read "Australi / a" at 320px. Picked cards too, as their border is thicker
      const split = () => cards.locator('.tp-card2-name').evaluateAll(names => names.flatMap(n => {
        const t = n.firstChild;
        return [...t.data.matchAll(/\S+/g)].filter(m => {
          const r = document.createRange();
          r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length);
          return new Set([...r.getClientRects()].map(b => Math.round(b.top))).size > 1;
        }).map(m => m[0]);
      }));
      expect(await split()).toEqual([]);
      for (const team of ['Argentina', 'Zimbabwe']) await cards.filter({ hasText: team }).click();
      await expect(page.locator('.is-grouped .tp-card2[aria-pressed="true"]')).toHaveCount(2);
      await settle(page);
      expect(await split()).toEqual([]);
    });

    test('Phase 2 header fits, with the badge on 3rd half too', async ({ page }) => {
      await page.goto(URL);
      await settle(page);
      const box = sel => page.locator(sel).boundingBox();
      const fits = async () => {
        const logo = await box('#ex-top .tp-logo'), nav = await box('#tp-cap'), cog = await box('#tp-dev-set svg');
        expect(logo.x).toBeGreaterThanOrEqual(0);
        expect(logo.x + logo.width).toBeLessThanOrEqual(nav.x);
        expect(cog.x + cog.width).toBeLessThanOrEqual(nav.x);
        expect(nav.x + nav.width).toBeLessThanOrEqual(width);
        return { logo, cog };
      };
      let at = await fits();
      expect(at.logo.x + at.logo.width).toBeLessThanOrEqual(at.cog.x);
      await page.evaluate(() => window.tpPicker.pickTeam('Australia'));
      await expect(page.locator('#tp-cap .v1-nb')).toBeVisible();
      at = await fits();
      if (width < 390) expect(at.logo.x + at.logo.width).toBeLessThanOrEqual(at.cog.x);
      // The badge clears the tab's last letter
      const gap = await page.evaluate(() => {
        const tab = document.querySelector('.tp-cap-i[data-view="plan"]'), r = document.createRange();
        r.selectNode([...tab.childNodes].filter(n => n.nodeType === 3 && n.data.trim()).pop());
        return tab.querySelector('.v1-nb').getBoundingClientRect().left - r.getBoundingClientRect().right;
      });
      expect(gap).toBeGreaterThanOrEqual(0);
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
