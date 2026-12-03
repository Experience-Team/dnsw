// Experimental (public/wireframes/experimental/frame.html), Home: the agreed sections in order, and finding a place in a sheet. Split from experimental.behaviour.spec.js on 2 Dec 2026;
// every test keeps its name. Self-contained: it does not use helpers.js's page set-up, which targets Version 1.
import { test, expect } from '@playwright/test';
import { settled } from './helpers.js';
import { URL, PHONE, toPlan, toPlanWith } from './experimental-helpers.js';

// 1 Dec 2026: the sections that render on Home, in order, on a phone and on desktop. The retired sections (the first planner
// sections, All matches and the old Play section) are removed; on desktop two of them had shown while they were only hidden
test.describe('Experimental: Home shows the agreed sections, in order', () => {
  const SHOWN = () => [...document.querySelectorAll('#tp-home > *')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 0)
    .map((el) => el.id || (el.matches('.tp-home-hero') ? 'hero' : el.tagName === 'FOOTER' ? 'footer' : el.className));
  const ORDER = ['hero', 'tp-home-welcome', 'tp-home-reads', 'v1-p-team', 'ex-wm', 'tp-home-kick', 'v1-p-venues', 'v1-p-beyond', 'tp-home-faq',
    'tp-home-glance', 'tp-soc', 'tp-home-share', 'tp-home-news', 'footer'];
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`at ${size.width} wide`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset');
      await expect(page.locator('#ex-wm-list > li').first()).toBeAttached();
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
      await expect(page.locator('#tp-home-plan, #tp-home-where, #tp-all, #tp-kick')).toHaveCount(0);
      await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&team=France');
      await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following France');
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
    });
  }
});

// Where you're staying on a phone (30 Nov 2026): a field that opens a sheet with the search pinned at its top, so people can type
test.describe('Experimental: find a place in a sheet on a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true });
  async function toStay(page) {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-card2:visible', { hasText: /France/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.getByRole('button', { name: /^Next/ }).last().click();
  }

  test('the field opens the sheet with the search focused; typing narrows it; a pick sets the place and closes it', async ({ page }) => {
    await toStay(page);
    await expect(page.locator('#tp-place-sel')).toHaveCount(0);   // no drop-down on step 3 any more
    await page.locator('#tp-place-btn').click();
    await expect(page.locator('#tp-ps')).toHaveClass(/is-open/);
    await expect(page.locator('#tp-ps-find')).toBeFocused();
    await expect(page.locator('#tp-ps-list .tp-ps-h').first()).toHaveText('Sydney area');   // nothing typed: every place, by area
    await page.keyboard.type('parr');
    await expect(page.locator('#tp-ps-list .tp-place-opt')).toHaveText(['Parramatta']);
    await page.locator('#tp-ps-list .tp-place-opt').first().click();
    await expect(page.locator('#tp-ps')).not.toHaveClass(/is-open/);
    expect(await page.evaluate(() => window.tpPicker.state.trip.base)).toBe('Parramatta');
    await expect(page.locator('#tp-place-btn')).toBeFocused();
  });

  test('no match offers Staying outside NSW; Escape and the cross close it and focus goes back to the field', async ({ page }) => {
    await toStay(page);
    await page.locator('#tp-place-btn').click();
    await page.keyboard.type('zzz');
    await expect(page.locator('#tp-ps-list')).toContainText('No NSW place matches');
    await page.keyboard.press('Escape');
    await expect(page.locator('#tp-ps')).not.toHaveClass(/is-open/);
    await expect(page.locator('#tp-place-btn')).toBeFocused();
    await page.locator('#tp-place-btn').click();
    await expect(page.locator('#tp-ps-find')).toHaveValue('');   // a fresh search each time
    await page.locator('#tp-ps [data-stack-close]').click();
    await expect(page.locator('#tp-place-btn')).toBeFocused();
    await page.locator('#tp-place-btn').click();
    await page.keyboard.type('zzz');
    await page.locator('#tp-ps [data-ps-out]').click();
    expect(await page.evaluate(() => window.tpPicker.state.trip.base)).toBe('outside');
  });
});

// 3 Dec 2026, after testing. Tapping the team picked unselects it; Make more of match day leads with the team's precinct, tagged
// "[Team] play here" (not a border that reads as a choice), the others under a closed Other match precincts; with no team, all of them
test.describe('Experimental: the team picked, and the precincts for it', () => {
  const tile = (page, n) => page.locator(`#v1-p-pick [data-v1-team="${n}"]`);
  const home = async (page) => { await page.setViewportSize(PHONE); await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset'); await expect(page.locator('#ex-wm-list > li').first()).toBeAttached(); };
  const top = (page) => page.locator('#v1-p-venues-list > li');
  const more = (page) => page.locator('#v1-p-venues .v1-p-venues-more');

  test('a tap on the team picked unselects it, and Follow no team is still there', async ({ page }) => {
    await home(page);
    await tile(page, 'Scotland').click();
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following Scotland');
    // Change team shows the grid again, Scotland marked, with Follow no team under it
    await page.locator('#v1-p-change').click();
    await expect(tile(page, 'Scotland')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-v1-clear]')).toHaveText('Follow no team');
    await tile(page, 'Scotland').click();
    await expect(page.locator('#v1-p-team-title')).toHaveText('Pick a team');
    await expect(tile(page, 'Scotland')).toHaveAttribute('aria-pressed', 'false');
    await expect(tile(page, 'Scotland')).toBeFocused();
    await expect(page.locator('[data-v1-clear]')).toHaveCount(0);
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual([]);
  });

  test('the precincts: the team\'s first with a tag, the others closed underneath; with no team, all of them', async ({ page }) => {
    await home(page);
    await expect(top(page)).toHaveCount(3);
    await expect(more(page)).toHaveCount(0);
    await expect(page.locator('#v1-p-venues .v1-p-venue-tag')).toHaveCount(0);
    await tile(page, 'Uruguay').click();
    await expect(top(page)).toHaveCount(1);
    await expect(top(page).first().locator('.v1-p-venue-tag')).toHaveText('Uruguay play here');
    // no outline that reads as a picked option: the same border as the other precincts' cards
    const edge = (l) => l.evaluate((e) => { const c = getComputedStyle(e); return [c.borderTopWidth, c.borderTopColor, c.borderLeftWidth, c.outlineStyle]; });
    await expect(more(page).locator('summary')).toHaveText('Other match precincts (2)');
    await expect(more(page)).not.toHaveAttribute('open', '');
    await expect(more(page).locator('.v1-p-venue').first()).toBeHidden();
    await more(page).locator('summary').click();
    await expect(more(page).locator('.v1-p-venue')).toHaveCount(2);
    await expect(more(page).locator('.v1-p-venue').first()).toBeVisible();
    await expect(more(page).locator('.v1-p-venue-tag')).toHaveCount(0);
    expect(await edge(top(page).first())).toEqual(await edge(more(page).locator('.v1-p-venue').first()));
    // a team with no NSW match: all of them, none tagged
    await page.locator('#v1-p-change').click();
    await tile(page, 'Scotland').click();
    await expect(top(page)).toHaveCount(3);
    await expect(more(page)).toHaveCount(0);
    await expect(page.locator('#v1-p-venues .v1-p-venue-tag')).toHaveCount(0);
  });
});

// 3 Dec 2026: with a team picked, Your plan's bar shows at the foot of Home, but it was inert until the planner's three
// questions were answered, so a tap went through to the page. On Home it now takes you to the planner, at the step reached
test.describe('Experimental: Your plan\'s bar on Home opens the planner', () => {
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`with a team picked and the questions not yet answered (${size.width} wide)`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset');
      await page.locator('#v1-p-pick [data-v1-team="Uruguay"]').click();
      const bar = page.locator('#tp-tl-toggle');
      await expect(bar).toBeVisible();
      await bar.click();
      await expect(page.getByText('Step 1 of 3')).toBeVisible();
      expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['Uruguay']);   // the team carries over
    });
  }
});
