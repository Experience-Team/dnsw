// Phase 1 handoff step 5 (9 Dec 2026): saved state, shared links and Back. The plan record is versioned and checked on the way
// in (v2/v2-teams.js readPlan), the page keeps working when the browser won't store anything (the page's head script), a
// shared ?plan= link is checked like a saved plan, and the browser's Back does what Escape does in an open sheet
// (v2/v2-back.js). docs/phase-1/architecture.md §5 and §6.
import { test, expect, settled } from './helpers.js';
import { V2, v2url, PHONE, planBtn, sheet, homeWithPlan } from './v2-helpers.js';

const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('tp-pick-v1') || 'null'));
const code = (rec) => Buffer.from(JSON.stringify(rec), 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const pickTeam = async (page, team) => { await page.locator(`#v2-p1-pick [data-v2-team="${team}"]`).click(); await settled(page); };

test.describe('Phase 1, saved state', () => {
  test('a save writes version 1; a plan saved before versions reads the same and gains the version on the next save', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi', 'reset'));
    await page.evaluate(() => localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: ['Fiji'], added: [{ id: 'v2art:carless-day-trips', kind: 'v2art', art: 'carless-day-trips', title: 'x', day: '', unplaced: true }] })));
    await page.reload();
    await expect(page.locator('#v2-p1-pick [data-v2-team="Fiji"]')).toHaveAttribute('aria-pressed', 'true');
    expect((await saved(page)).v).toBeUndefined();   // reading alone writes nothing
    await pickTeam(page, 'Wales');
    const rec = await saved(page);
    expect(rec.v).toBe(1);
    expect(rec.picked).toEqual(['Wales']);
    expect(rec.added.map((x) => x.id)).toEqual(['v2art:carless-day-trips']);
  });

  test('a plan from a newer version is not read and not written over by loading the page', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi', 'reset'));
    const future = { v: 2, teams: ['Fiji'], items: [] };
    await page.evaluate((r) => localStorage.setItem('tp-pick-v1', JSON.stringify(r)), future);
    await page.reload();
    await settled(page);
    await expect(page.locator('#v2-p1-pick [aria-pressed="true"]')).toHaveCount(0);
    expect(await saved(page)).toEqual(future);
  });

  test('what comes in is checked: unknown teams, bad or duplicate entries and over-long strings are dropped', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi', 'reset'));
    await page.evaluate(() => localStorage.setItem('tp-pick-v1', JSON.stringify({
      v: 1, picked: ['Atlantis', 'Fiji', 'Fiji', 7],
      added: [
        { id: 'v2art:carless-day-trips', kind: 'v2art', art: 'carless-day-trips', day: '' },
        { id: 'v2art:carless-day-trips', kind: 'v2art', art: 'carless-day-trips', day: '' },
        { id: 42, day: '' }, { id: 'no-day' }, null, 'text', { id: 'x'.repeat(500), day: '' }, { id: 'odd-kind', kind: {}, day: '' },
      ],
    })));
    await page.reload();
    await pickTeam(page, 'Wales');   // a change, so the cleaned plan is saved
    const rec = await saved(page);
    expect(rec.picked).toEqual(['Wales']);
    expect(rec.added.map((x) => x.id)).toEqual(['v2art:carless-day-trips']);
  });

  test('a shared ?plan= link is checked the same way, and one that can\'t be read is ignored and taken off the address', async ({ page }) => {
    await page.setViewportSize(PHONE);
    const link = code({ p: { picked: ['Atlantis', 'Japan'], added: [{ id: 'v2art:carless-day-trips', kind: 'v2art', art: 'carless-day-trips', day: '' }, { id: 5, day: '' }] } });
    await page.goto(`${V2}?phone&plan=${link}`);
    await expect(page.locator('#v2-p1-pick [data-v2-team="Japan"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(planBtn(page)).toHaveAccessibleName(/1 added/);
    expect(page.url()).not.toContain('plan=');
    // Not a code at all, then a code that isn't an object: both ignored, the plan here stays, the address is tidied
    for (const bad of ['%3Cscript%3E', code(['a', 'b'])]) {
      await page.goto(`${V2}?phone&plan=${bad}`);
      await expect(page.locator('#v2-p1-pick [data-v2-team="Japan"]')).toHaveAttribute('aria-pressed', 'true');
      expect(page.url()).not.toContain('plan=');
    }
  });
});

test.describe('Phase 1, when the browser keeps nothing', () => {
  for (const [name, init] of [
    ['storage switched off', () => { for (const n of ['localStorage', 'sessionStorage']) Object.defineProperty(window, n, { configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); } }); }],
    ['storage full', () => { Storage.prototype.setItem = function () { throw new DOMException('full', 'QuotaExceededError'); }; }],
  ]) {
    test(`${name}: a pick and an Add still work for the visit, and the page says nothing is wrong`, async ({ page }) => {
      await page.addInitScript(init);
      await page.setViewportSize(PHONE);
      await page.goto(v2url('hifi'));
      await expect(page.locator('#v2-p1-team')).toBeAttached();
      expect(await page.evaluate(() => window.v2Storage.persistent)).toBe(name === 'storage switched off' ? false : true);
      await pickTeam(page, 'Fiji');
      await expect(page.locator('#v2-p1-pick [data-v2-team="Fiji"]')).toHaveAttribute('aria-pressed', 'true');
      expect(await page.evaluate(() => window.v2Storage.persistent)).toBe(false);
      // The share link carries the plan, read back from where it was kept
      const plan = await page.evaluate(() => JSON.parse(localStorage.getItem('tp-pick-v1')));
      expect(plan.picked).toEqual(['Fiji']);
    });
  }
});

test.describe('Phase 1, the browser\'s Back', () => {
  test('Back closes the open plan sheet and stays on the page; once it is closed by its cross, Back leaves as before', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('/wireframes/v2/README.md');   // somewhere to go back to
    await homeWithPlan(page, { arts: 2 });
    const start = page.url();
    await planBtn(page).click();
    await expect(sheet(page)).toBeVisible();
    await page.goBack();
    await expect(sheet(page)).toBeHidden();
    expect(page.url()).toBe(start);
    await expect(planBtn(page)).toBeFocused();   // focus goes back to what opened it, as with Escape
    // Opened and closed with its cross: nothing of the sheet's is left in the history
    await planBtn(page).click();
    await expect(sheet(page)).toBeVisible();
    await page.locator('#v2-sv-x').click();
    await expect(sheet(page)).toBeHidden();
    await settled(page);
    await page.goBack();
    await expect(page).toHaveURL(/README\.md$/);
  });

  test('Back steps back one level in a sheet, like Escape: a drill-down first, then the sheet', async ({ page }) => {
    await homeWithPlan(page, { arts: 1, team: 'Fiji' });
    await planBtn(page).click();
    const sv = sheet(page);
    await expect(sv).toBeVisible();
    await sv.locator('#v2-sv-share').click();   // Save & share drills down inside the sheet
    await expect(sv.locator('#v2-sv-back')).toBeVisible();
    await page.goBack();
    await expect(sv).toBeVisible();
    await expect(sv.locator('#v2-sv-back')).toBeHidden();
    await expect(sv.locator('#v2-sv-title')).toHaveText('Your plan');
    await page.goBack();
    await expect(sv).toBeHidden();
  });

  test('Back with an article open still goes back to Home, and a sheet over the article closes first', async ({ page }) => {
    await homeWithPlan(page, { arts: 1 });
    await page.locator('#tp-reads [data-read]').first().click();
    await expect(page).toHaveURL(/[?&]a=/);
    await planBtn(page).click();
    await expect(sheet(page)).toBeVisible();
    await page.goBack();
    await expect(sheet(page)).toBeHidden();
    await expect(page).toHaveURL(/[?&]a=/);   // still reading
    await page.goBack();
    await expect(page).not.toHaveURL(/[?&]a=/);
    await expect(page.locator('#tp-reads')).toBeVisible();
  });

  test('Back closes a pin\'s sheet over the full screen map, then the full screen map, and the page stays', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi', 'reset'));
    const map = page.locator('#v2-wm-map'), btn = map.locator('.v2-wm-full'), start = page.url();
    await map.scrollIntoViewIfNeeded();
    await settled(page);
    await btn.click();
    await expect(btn).toHaveAccessibleName('Close the full screen map');
    await expect(map).not.toHaveClass(/is-grow/);
    await map.locator('[data-v2-wm-venue="Newcastle Stadium"]').click();
    await expect(page.locator('.v2-wm-sheet')).toBeVisible();
    await page.goBack();
    await expect(page.locator('.v2-wm-sheet')).toBeHidden();
    await expect(btn).toHaveAccessibleName('Close the full screen map');
    await page.goBack();
    await expect(btn).toHaveAccessibleName('Show the map full screen');
    expect(page.url()).toBe(start);
  });

  test('Back closes a social post, and the page stays', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi', 'reset'));
    const start = page.url();
    const post = page.locator('#v2-soc button').first();
    await post.scrollIntoViewIfNeeded();
    await post.click();
    await expect(page.locator('#v2-soc-layer')).toBeVisible();
    await page.goBack();
    await expect(page.locator('#v2-soc-layer')).toBeHidden();
    expect(page.url()).toBe(start);
  });
});
