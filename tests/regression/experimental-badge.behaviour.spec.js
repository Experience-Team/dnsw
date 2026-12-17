// Experimental (Phase 2): Home has no plan bar (17 Dec 2026, Mopo). What is added on Home flies into a badge on the 3rd half
// tab, which counts what is new; the badge opens What's new: Home's adds first, already on their day, then the pile to sort.
import { test, expect } from '@playwright/test';
import { settled } from './helpers.js';
import { URL, PHONE, toPlan } from './experimental-helpers.js';

test.use({ viewport: PHONE });

async function addArticlePlace(page, n = 0) {
  await page.getByText('10 ways to experience', { exact: false }).first().click(); await settled(page);
  const add = page.locator('.tp-art-pl-row button[aria-pressed="false"]').nth(n);
  await add.scrollIntoViewIfNeeded();
  await add.click(); await settled(page);
}

test('Home has no plan bar: an add flies into the badge on the 3rd half tab, which hides on that tab', async ({ page }) => {
  await page.goto(URL); await settled(page);
  const badge = page.locator('#tp-cap .v1-nb');
  await expect(badge).toBeHidden();
  await addArticlePlace(page);
  await expect(page.locator('#tp-tl-toggle')).not.toBeInViewport();
  await expect(badge).toBeVisible();
  await expect(badge.locator('.v1-nb-n')).toHaveText('1');
  await page.locator('#tp-cap [data-view="plan"]').click({ position: { x: 8, y: 8 } }); await settled(page);
  await expect(badge).toBeHidden();
});

test("What's new: what was added on Home comes first, already on its day, then the pile's ideas to sort", async ({ page }) => {
  await toPlan(page);
  // One idea in the pile, from the board
  await page.locator('[data-bo-mood="All"]').click();
  const c = page.locator('.v1-bo-c:has([data-bo-plus][aria-pressed="false"])').first();
  const idea = (await c.locator('.v1-bo-n').innerText()).trim();
  await c.locator('[data-bo-plus]').click(); await settled(page);
  await page.locator('#tp-cap [data-view="event"]').click(); await settled(page);
  const badge = page.locator('#tp-cap .v1-nb');
  await expect(badge.locator('.v1-nb-n')).toHaveText('1');
  await addArticlePlace(page);
  await expect(badge.locator('.v1-nb-n')).toHaveText('2');
  await badge.click(); await settled(page);
  await expect(page.locator('[data-nw]')).toBeVisible();
  await expect(page.locator('.v1-nw-card .v1-so-fh')).toContainText(/^Already on|^Saved/);
  await page.locator('[data-nw-ok]').click(); await settled(page);
  await expect(page.locator('.v1-so-n')).toHaveText(idea);   // Sort your ideas takes over
  await expect(badge.locator('.v1-nb-n')).toHaveText('1');
});
