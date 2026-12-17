// Experimental (public/wireframes/experimental/frame.html): what its spec files share (2 Dec 2026, when
// experimental.behaviour.spec.js was split by area). The page's address, and the walks through the questions to the plan.
import { expect } from '@playwright/test';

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

// Questions to the plan page: Wales, 13 to 20 Oct, Sydney CBD
export async function toPlan(page) {
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  await page.locator('button:visible', { hasText: /Wales/ }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await setDays(page, 'Wed 13 Oct', 'Wed 20 Oct');
  await page.getByRole('button', { name: /^Next/ }).last().click();
  await page.getByRole('button', { name: /Next: your stay/ }).click();   // Your matches (9 Dec 2026): as they start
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
  if (onMatches) await onMatches();   // Your matches (9 Dec 2026): picks to make; left as they start otherwise
  await page.getByRole('button', { name: /Next: your stay/ }).click();
  await page.getByRole('button', { name: place }).first().click();
  await page.getByRole('button', { name: /See your plan/ }).click();
  await expect(page.locator('#v1-board')).toBeAttached();
}
