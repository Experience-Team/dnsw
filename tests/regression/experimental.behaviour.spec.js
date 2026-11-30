// Experimental (public/wireframes/experimental/frame.html), 30 Nov 2026: the ideas list, Choose a day, the waiting list and the
// full-screen question steps on a phone. Self-contained: it does not use helpers.js, which targets Version 1.
import { test, expect } from '@playwright/test';

const URL = '/wireframes/experimental/frame.html?phone&reset';
const PHONE = { width: 390, height: 844 };

// Questions to the plan page: Wales, 13 to 20 Oct, Sydney CBD
async function toPlan(page) {
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  await page.locator('button:visible', { hasText: /Wales/ }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await page.locator('button.tp-cal-d[aria-label="Wed 13 Oct"]:visible').click();
  await page.locator('button.tp-cal-d[aria-label="Wed 20 Oct"]:visible').click();
  await page.getByRole('button', { name: /^Next/ }).last().click();
  await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
  await page.getByRole('button', { name: /See your plan/ }).click();
  await expect(page.locator('#v1-ideas')).toBeAttached();
}

test.describe('Experimental: question steps on a phone', () => {
  test.use({ viewport: PHONE });

  test('each question is full screen: no header, tab bar or Grid / Fan row, Back top left, teams as a grid', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const phone = page.locator('#tp-phone');
    await expect(phone).toHaveClass(/fc-full/);
    for (const sel of ['.tp-top', '.tp-cap-wrap', '#tp-util']) await expect(phone.locator(sel).first()).toBeHidden();
    await expect(page.locator('#tp-fan2-wrap')).toHaveClass(/is-grid/);
    const back = page.locator('.tp-fc-backbtn:visible');
    await expect(back).toHaveCount(1);
    await expect(back).toHaveAttribute('aria-label', 'Back to Home');
    const box = await back.boundingBox();
    expect(box.x).toBeLessThan(24);
    expect(box.y).toBeLessThan(32);
    // The page cannot be dragged sideways
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('Back on step 1 goes to Home, and Home still shows the fan or the grid it had', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-fc-backbtn[data-fc-home]').click();
    await expect(page.locator('#tp-phone')).toHaveClass(/is-home/);
    await expect(page.locator('.tp-cap-wrap').first()).toBeVisible();
  });

  test('Back from steps 2 and 3 goes to the step before and keeps the pick', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.locator('.tp-fc-top .tp-fc-backbtn[data-fc-go="-1"]').click();
    expect(await page.evaluate(() => window.tpFlowC.step())).toBe('teams');
    await expect(page.locator('.tp-card2[aria-pressed="true"]')).toHaveCount(1);
  });
});

test.describe('Experimental: ideas, Choose a day and the waiting list', () => {
  test.use({ viewport: PHONE });

  test('a card suggests a day, says it can change, and Add places it', async ({ page }) => {
    await toPlan(page);
    const card = page.locator('.v1-ic').first();
    await expect(card.locator('.v1-ic-goes')).toContainText('Suggested:');
    const later = card.locator('.v1-ic-later');
    await expect(later).toHaveText('You can change this later');
    expect(await later.evaluate((e) => getComputedStyle(e).fontSize)).toBe('14px');
    await card.locator('.tp-add').click();
    await expect(page.locator('.v1-ic').first()).toHaveClass(/is-done/);
    await expect(page.locator('#tp-tl-toggle')).toContainText('0.5 of');
  });

  test('the day opens a calendar; picking a day and Use this day changes the suggestion', async ({ page }) => {
    await toPlan(page);
    const link = page.locator('.v1-ic .v1-ic-day').first();
    await link.click();
    const sheet = page.locator('.tp-pm-pick');
    await expect(sheet).toBeVisible();
    // Free days are solid, a match day carries the match mark, nothing is a long list of repeated labels
    await expect(sheet.locator('.v1-pc-d.is-free').first()).toBeVisible();
    await sheet.locator('.v1-pc-d.is-free').nth(2).click();
    await expect(page.locator('#v1-pc-sum')).toContainText('Goes on');
    await page.locator('[data-pc-ok]').click();
    await expect(sheet).toBeHidden();
    await expect(page.locator('.v1-ic .v1-ic-goes').first()).not.toContainText('Wed afternoon');
    // Focus is back on the day link
    expect(await page.evaluate(() => document.activeElement.classList.contains('v1-ic-day'))).toBe(true);
  });

  test('a busy day is added as an option: it takes no block', async ({ page }) => {
    await toPlan(page);
    await page.locator('.v1-ic .tp-add').first().click();           // Wed afternoon is now used
    await page.locator('.v1-ic:not(.is-done) .v1-ic-day').first().click();
    await page.locator('.v1-pc-d.is-opt').first().click();
    await expect(page.locator('#v1-pc-sum')).toContainText('as an option');
    await page.locator('[data-pc-ok]').click();
    await page.locator('.v1-ic:not(.is-done) .tp-add').first().click();
    await expect(page.locator('#tp-tl-toggle')).toContainText('0.5 of');   // still one block used
    await expect(page.locator('#tp-tl-toggle')).toContainText('2 added');
  });

  test('the waiting list: the day opens Your plan at the list, and Add to… opens the calendar over it', async ({ page }) => {
    await toPlan(page);
    await page.evaluate(() => ['tp-liked-v1', 'exp:tp-liked-v1', 'exp:flow-c:tp-liked-v1'].forEach((k) => localStorage.setItem(k, JSON.stringify(['syd-opera-house', 'syd-bondi-coogee']))));
    await page.goto('/wireframes/experimental/frame.html?phone');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const rows = page.locator('.v1-lk-row');
    await expect(rows).toHaveCount(2);
    await expect(rows.first().locator('.v1-ic-later')).toHaveText('You can change this later');
    await rows.first().locator('[data-wl-plan]').click();
    await expect(page.locator('#v1-bd-lh')).toBeVisible();
    await page.locator('[data-bd-addto]').first().click();
    await expect(page.locator('.tp-pm-pick')).toBeVisible();
    await expect(page.locator('[data-pc-ok]')).toHaveText('Add to your plan');
    await page.locator('[data-pc-ok]').click();
    await expect(page.locator('.v1-bd-lk')).toHaveCount(1);
  });

  test('reduced motion: a folded card and the nearby chevron do not animate', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await toPlan(page);
    await page.locator('.v1-ic .tp-add').first().click();
    const done = page.locator('.v1-ic.is-done').first();
    expect(await done.evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
    expect(parseFloat(await page.locator('.v1-md-chev').first().evaluate((e) => getComputedStyle(e).transitionDuration))).toBeLessThan(0.01);
  });
});

test.describe('Experimental: Your plan sheet', () => {
  test.use({ viewport: PHONE });

  test('the trip card preview and counts line are gone and Share is a neutral button', async ({ page }) => {
    await toPlan(page);
    await page.locator('.v1-ic .tp-add').first().click();
    await page.locator('#tp-tl-toggle').click();
    await expect(page.locator('#rb-counts')).toHaveCount(0);
    await expect(page.locator('.rb-card-wrap')).toBeHidden();
    const share = page.locator('#tp-tl-share');
    await expect(share).toBeVisible();
    expect(await share.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe('rgb(31, 31, 31)');
  });
});
