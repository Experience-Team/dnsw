import { test, expect, PHONE, URL, toPlanWith } from './experimental-helpers.js';
import { settled } from './helpers.js';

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

// 24 Dec 2026: the team selection review
test.describe('picking several teams on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  const EIGHT = ['New Zealand', 'Hong Kong China', 'Australia', 'Portugal', 'South Africa', 'Argentina', 'Zimbabwe', 'Wales'];

  test('step 1 has Clear all from two teams, with Undo in its place', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const clear = page.locator('[data-fc-clear="all"]');
    await page.locator('.tp-card2:visible', { hasText: 'Wales' }).click();
    await expect(clear).toHaveCount(0);
    await page.locator('.tp-card2:visible', { hasText: 'Japan' }).click();
    await clear.click();
    await expect(page.locator('.tp-card2.is-picked')).toHaveCount(0);
    await page.locator('[data-fc-clear="undo"]').click();
    await expect(page.locator('.tp-card2.is-picked')).toHaveCount(2);
  });

  test('eight teams leave room for the list and Save, and Add team opens the same list', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await toPlanWith(page, EIGHT, 'Wed 13 Oct', 'Wed 20 Oct', 'Sydney CBD',
      async () => { while (await page.locator('.tp-ms-c[aria-pressed="true"]').count()) await page.locator('.tp-ms-c[aria-pressed="true"]').first().click(); });   // no match kept, so clearing the teams brings Add team back
    const teams = page.locator('[data-nar-teams]:visible').first();
    await teams.click();
    const sheet = page.locator('#tp-ts');
    await settled(page, '#tp-ts');
    const box = await sheet.locator('.tp-ts-acts button').boundingBox();
    expect(box.y + box.height).toBeLessThanOrEqual(568);
    expect((await sheet.locator('.tp-ts-body').boundingBox()).height).toBeGreaterThan(120);
    await expect(page.locator('#tp-ts-count-text')).toContainText('in your days');
    // Clear all is confirmed once, beside Save, with Undo there
    await page.locator('#tp-ts-clear').click();
    await expect(sheet.locator('.tp-ts-said')).toHaveText('All teams cleared.');
    await page.locator('#tp-ts-undo').click();
    await expect(sheet.locator('.tp-ts-said')).toHaveText('Your teams are back.');
    await expect(sheet.locator('.tp-ts-chip')).toHaveCount(8);
    await page.locator('#tp-ts-clear').click();
    await page.keyboard.press('Escape');
    // Add team opens the same list; once a team is picked it is gone, and focus stays on the page
    await page.locator('#tp-tl-addteam').click();
    await expect(page.locator('#tp-ts-title')).toHaveText('Pick your teams');
    await sheet.locator('.tp-list-opt', { hasText: 'Ireland' }).click();
    await expect(sheet.locator('.tp-ts-said')).toHaveText('Ireland added to your teams.');
    await sheet.getByRole('button', { name: 'Save' }).click();
    await expect(page.locator('[data-nar-teams]:visible').first()).toHaveText('Ireland.');
    await expect.poll(() => page.evaluate(() => document.activeElement === document.body)).toBe(false);
  });

  test('on desktop Add team sits beside Organise and share your plan, never over it', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await toPlanWith(page, ['Wales'], 'Fri 15 Oct', 'Sun 17 Oct', 'Sydney CBD',
      async () => { while (await page.locator('.tp-ms-c[aria-pressed="true"]').count()) await page.locator('.tp-ms-c[aria-pressed="true"]').first().click(); });
    await page.locator('[data-nar-teams]:visible').first().click();
    await page.locator('#tp-ts .tp-list-opt', { hasText: 'Wales' }).click();
    await page.keyboard.press('Escape');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(URL.replace('phone&reset', 'desktop'));
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await expect(page.locator('#tp-tl-addteam')).toBeVisible();
    await settled(page);
    const add = await page.locator('#tp-tl-addteam').boundingBox(), cta = await page.locator('.v1-prog-cta').boundingBox();
    expect(add.x + add.width).toBeLessThanOrEqual(cta.x - 16);
  });

  test('Clear teams on Home leaves the team fan in view', async ({ page }) => {
    await page.goto(URL);
    for (const n of ['Wales', 'Australia']) {
      const card = page.locator(`#v1-p-pick [data-v1-team="${n}"]`);
      await card.focus(); await card.press('Space');
    }
    await settled(page);
    await page.locator('[data-v1-clear]').click();
    await settled(page);
    await expect(page.locator('#v1-p-team-title')).toBeInViewport();
    await expect(page.locator('#v1-p-pick .tf-fan')).toBeInViewport({ ratio: 0.2 });
  });
});
