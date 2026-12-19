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
  // Wales was seen on the plan page, so it no longer counts (19 Dec 2026, Mopo: clear it once seen): only the idea to sort
  await expect(badge.locator('.v1-nb-n')).toHaveText('1');
  await addArticlePlace(page);
  await expect(badge.locator('.v1-nb-n')).toHaveText('2');
  // An article place goes into the pile too (17 Dec 2026, Mopo), so What's new is Sort your ideas with both
  await badge.click(); await settled(page);
  await expect(page.locator('[data-nw]')).toHaveCount(0);
  await expect(page.locator('.v1-so-n')).toHaveText(idea);
  await expect(page.locator('#v1-so-count')).toContainText('2');
});

test('Before days are set, the pile still fills; Sort your ideas asks for days', async ({ page }) => {
  await page.goto(URL); await settled(page);
  await addArticlePlace(page);
  const badge = page.locator('#tp-cap .v1-nb');
  await expect(badge.locator('.v1-nb-n')).toHaveText('1');
  await badge.click(); await settled(page);
  await expect(page.locator('#tp-pm-title')).toHaveText('1 idea on your shortlist');
  await page.locator('[data-so-days]').click(); await settled(page);
  await expect(page.locator('#tp-pm-title')).toBeVisible();
});

test('A team picked on Home counts in the badge until the plan has been seen, and a new team counts again', async ({ page }) => {
  await page.goto(URL); await settled(page);
  const badge = page.locator('#tp-cap .v1-nb');
  await page.locator('#v1-p-team .tf-card[aria-label="Wales"]').click(); await settled(page);
  await expect(badge.locator('.v1-nb-n')).toHaveText('1');
  // The 3rd half tab opens the questions with Wales: the plan has been seen, so back on Home the badge has cleared
  await page.locator('#tp-cap [data-view="plan"]').click({ position: { x: 8, y: 8 } }); await settled(page);
  await page.goto(URL.replace('&reset', '')); await settled(page);
  await expect(badge).toBeHidden();
  await page.locator('#v1-p-team .tf-card[aria-label="France"]').click(); await settled(page);
  await expect(badge.locator('.v1-nb-n')).toHaveText('1');
});
