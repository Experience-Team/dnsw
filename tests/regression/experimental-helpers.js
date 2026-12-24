// Experimental (public/wireframes/experimental/frame.html): what its spec files share (2 Dec 2026, when
// experimental.behaviour.spec.js was split by area). The page's address, and the walks through the questions to the plan.
import { test as base, expect } from '@playwright/test';

// Every Phase 2 test fails on a script error in the page or the desktop page framed inside it (15 Dec 2026, asked for:
// broken annotations threw on load and no test noticed). Only uncaught errors count, not console messages or missing
// pictures. The specs import test from here, not from Playwright.
export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(`${e.message}${e.stack ? '\n' + e.stack.split('\n').slice(1, 3).join('\n') : ''}`));
    await use(page);
    if (errors.length) {
      testInfo.annotations.push({ type: 'page errors', description: errors.join('\n') });
      expect(errors, 'The page threw a script error').toEqual([]);
    }
  },
});
export { expect };

export const URL = '/wireframes/experimental/frame.html?phone&reset';
export const PHONE = { width: 390, height: 844 };

// Step 2 starts filled in around the team's matches, and a tap then moves the nearer end (14 Dec 2026): Reset first, so two
// taps set exactly these days
export async function setDays(page, from, to) {
  const reset = page.locator('#tp-ask [data-act="clear"]:visible');
  if (await reset.count()) await reset.click();
  await page.locator(`button.tp-cal-d[aria-label^="${from}"]:visible`).click();
  await page.locator(`button.tp-cal-d[aria-label^="${to}"]:visible`).click();
}

// These plan scenarios assume attendance. Choose the team's NSW pool matches
// explicitly in step 3, leaving other teams, later rounds and away days alone.
export async function attendNSW(page) {
  await page.locator('#tp-fc-ms').waitFor();
  const choices = page.locator('#tp-fc-ms [aria-label="Your matches"] .tp-ms-c:not(.is-away)');
  for (const card of await choices.all()) await card.click();
}

// Questions to the plan page: Wales, 13 to 20 Oct, Sydney CBD
export async function toPlan(page) {
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  await page.locator('button:visible', { hasText: /Wales/ }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await setDays(page, 'Wed 13 Oct', 'Wed 20 Oct');
  await page.getByRole('button', { name: /^Next/ }).last().click();
  await attendNSW(page);
  await page.getByRole('button', { name: /Next: your stay/ }).click();
  await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
  await page.getByRole('button', { name: /See your plan/ }).click();
  await expect(page.locator('#v1-board')).toBeAttached();
}

// 30 Nov 2026 session: the steps, the opening sentence, the one ideas engine, watch days, no team, the timeline
export async function toPlanWith(page, teams, from, to, place = 'Sydney CBD', onMatches = null) {
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  for (const t of teams) await page.locator('.tp-card2:visible', { hasText: new RegExp(t) }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await setDays(page, from, to);
  await page.getByRole('button', { name: /^Next/ }).last().click();
  if (teams.length) await attendNSW(page);
  if (onMatches) await onMatches();
  await page.getByRole('button', { name: /Next: your stay/ }).click();
  await page.getByRole('button', { name: place }).first().click();
  await page.getByRole('button', { name: /See your plan/ }).click();
  await expect(page.locator('#v1-board')).toBeAttached();
}
