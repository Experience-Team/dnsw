import { test, expect, PHONE } from './experimental-helpers.js';

const url = '/wireframes/experimental/frame.html?desktop&tp-now=2027-09-01';
const shared = 'Mon 11 Oct|Italy v Romania';
const badge = '#tp-cap .v1-nb';
const local = '.deal-local .deal-choice';
async function choose(page, name) {
  const field = page.locator('.tf-find-in');
  await field.fill(name);
  await field.press('Enter');
}
async function count(page, n) {
  const b = page.locator(badge);
  if (!n) return expect(b).toBeHidden();
  await expect(b).toBeVisible();
  await expect(b.locator('.v1-nb-n')).toHaveText(String(n));
}

test.use({ reducedMotion: 'reduce' });

test('Phase 2 counts followed NSW teams once each, independent of fixtures and shared opponents', async ({ page }) => {
  await page.goto(url);
  await expect(page.locator('.deal-review')).toHaveCount(0);
  await expect(page.locator('.tp-home-hero')).toBeInViewport();
  await choose(page, 'Argentina');
  await count(page, 0);
  await choose(page, 'Italy');
  await count(page, 1);
  await expect(page.locator(local + '[aria-pressed="false"]')).toHaveCount(2);
  await page.locator(local).first().click();
  await count(page, 1);
  await choose(page, 'Romania');
  await count(page, 2);
  await expect(page.locator(local)).toHaveCount(2);
  await page.reload();
  await count(page, 2);
  await expect(page.locator(local + '[aria-pressed="true"]')).toHaveCount(1);
  await choose(page, 'Italy');
  await count(page, 1);
  await expect(page.locator(local)).toHaveAccessibleName(/In your plan/);
  await choose(page, 'Romania');
  await count(page, 0);
  await choose(page, 'Italy');
  await expect(page.locator(local).first()).toHaveAccessibleName(/In your plan/);
  await page.locator(local).first().click();
  await expect(page.locator(local + '[aria-pressed="false"]')).toHaveCount(2);
  await page.goto(url + '&classic');
  await expect(page.locator('.tf-find-in')).toBeVisible();
  await expect(page.locator('.deal-review')).toHaveCount(0);
  expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual([]);
});

test('Team-only badge opens the four steps and only explicit choices reach the day plan', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(url);
  await choose(page, 'Italy');
  await count(page, 1);
  await expect(page.locator(badge)).toBeInViewport();
  await page.locator(badge).click();
  await count(page, 0);
  await page.locator('.tp-card2:visible', { hasText: 'France' }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await page.getByRole('button', { name: /^Next/ }).last().click();
  const inPlan = page.locator('#tp-fc-ms [data-ms][aria-pressed="true"]');
  await expect(page.locator('#tp-fc-ms [data-ms]:not(.is-away):not(.is-ko)')).toHaveCount(3);
  await expect(inPlan).toHaveCount(0);
  await page.locator('[data-ms="' + shared + '"]').click();
  await expect(inPlan).toHaveCount(1);
  await page.getByRole('button', { name: /Next: your stay/ }).click();
  await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
  await page.getByRole('button', { name: /See your plan/ }).click();
  await expect(page.locator('#v1-board')).toBeAttached();
  expect(await page.evaluate(() => window.tpPicker.userMatches().filter(m => !m.f.a).map(m => m.key))).toEqual([shared]);
  await page.locator('#tp-cap [data-view="event"]').click();
  await count(page, 0);   // both teams were seen in the plan, so the badge has cleared (19 Dec 2026, Mopo: clear it once seen)
  await expect(page.locator(local + '[aria-pressed="true"]')).toHaveAttribute('data-fixture',shared);
});

test('A shared team link suggests fixtures and the badge still opens saved ideas', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(url + '&team=Italy');
  await count(page, 1);
  await expect(page.locator(local + '[aria-pressed="false"]')).toHaveCount(2);
  await page.getByText('10 ways to experience', { exact: false }).first().click();
  await page.locator('.tp-art-pl-row button[aria-pressed="false"]').first().click();
  await count(page, 2);
  await page.locator(badge).click();
  await expect(page.locator('#tp-pm-title')).toHaveText('1 idea on your shortlist');
});

// Catch-up, 24 Dec 2026, for PR 947 (19 Dec 2026): Phase 2's fan names each team under its code, and a match card pairs each
// flag with its team's code
test('the fan names each team under its code, and a match card pairs each team\'s flag with its code', async ({ page }) => {
  await page.goto(url);
  const fan = page.locator('.tf-fan');
  await expect(fan.locator('[data-v1-team="Italy"] .deal-country')).toHaveText('Italy');
  await expect(fan.locator('[data-v1-team="USA"] .deal-country')).toHaveText('United States');
  await expect(fan.locator('[data-v1-team="USA"]')).toHaveAttribute('aria-label', 'USA, United States');
  await choose(page, 'Italy');
  const card = page.locator(local).first();
  await expect(card.locator('.deal-side')).toHaveCount(2);
  await expect(card.locator('.deal-side img.tp-fl')).toHaveCount(2);
  await expect(card.locator('.deal-side .tf-code')).toHaveText('ITA');
});
