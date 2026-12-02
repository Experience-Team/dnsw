// Version 2 (Phase 1), setup: it opens, keeps apart from the other prototypes and its saved state is its own; Reset.
// Split from v2.behaviour.spec.js on 2 Dec 2026; every test keeps its name. Every test also fails on a console error (helpers.js).
import { test, expect, SIZES, PAGE, settled } from './helpers.js';
import { V2, v2url, frameOf, openGame, kickAt, inGame, seePlaces, score, demoOf, playNow, game, state, pitchClick, WIDE, PHONE, openGameAt, showCard, planBtn, sheet, homeWithPlan } from './v2-helpers.js';

test.describe('Version 2', () => {
  for (const theme of ['hifi']) {   // low fidelity was removed on 29 Nov 2026
    for (const width of [390, 320]) {
      test(`opens in phone view · ${theme} · ${width}`, async ({ page }) => {
        await page.setViewportSize({ width, height: SIZES[width] });
        await page.goto(v2url(theme));
        await expect(page.locator('#tp-phone')).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('hifi');
      });
    }
  }

  test('?theme=wireframe is ignored: it opens in high fidelity, with no switch', async ({ page }) => {
    await page.goto(v2url('wireframe'));
    await expect(page.locator('#tp-phone')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.getAttribute('data-theme'))).toBe('hifi');
    await expect(page.locator('#pv-theme-toggle')).toHaveCount(0);
  });

  test('its tabs show only Version 2 and the Iterations placeholder', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(V2);
    const tabs = page.locator('.pv-side .pv-tabs .pv-tab');
    await expect(tabs).toHaveText(['Version 2', 'Iterations, none saved yet']);
    await expect(page.locator('.pv-side .pv-tabs a.pv-tab')).toHaveCount(1);
    await expect(page.locator('.pv-tabs .v2-tab-soon')).toHaveAttribute('aria-disabled', 'true');
    // Version 1 (Options A to C) only from the panel's Open Version 1, never from the tabs
    const back = page.locator('.pv-side a[href*="prototype-pick-your-team.html"]');
    await expect(back).toHaveCount(1);
    await expect(back).toHaveText('Open Version 1');
    expect(await page.locator('.pv-tabs a[href*="prototype-pick-your-team.html"]').count()).toBe(0);
    await back.click();
    await expect(page).toHaveURL(/prototype-pick-your-team\.html\?phase=2$/);
  });

  test('the Settings menu lists only Version 2', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await page.locator('#tp-dev-set').click();
    await expect(page.locator('#tp-dev-menu a.tp-dev-item')).toHaveText(['Version 2']);
    await expect(page.locator('#tp-dev-menu #tp-reset')).toBeVisible();
  });

  test('loads the shared data and none of the Options A to C behaviour scripts', async ({ page }) => {
    await page.goto(V2);
    const got = await page.evaluate(() => ({
      data: [!!window.cnFixtures, !!window.cnDestinations, !!window.cnGeo, !!window.TP_WORDS, !!window.TP_ARTICLES],
      scripts: [...document.scripts].map((s) => s.getAttribute('src')).filter(Boolean),
      picker: typeof window.tpPicker, flowC: typeof window.tpFlowC,
    }));
    expect(got.data).toEqual([true, true, true, true, true]);
    expect(got.picker).toBe('undefined');
    expect(got.flowC).toBe('undefined');
    for (const s of ['concepts-teams.js', 'concepts-third-half.js', 'concepts-map.js', 'concepts-plan.js', 'concepts-home.js', 'concepts-flow-c.js']) {
      expect(got.scripts, `Version 2 must not load ${s}`).not.toContain(s);
    }
    // and every script is its own copy (2 Dec 2026): none from the folder the other prototypes share
    expect(got.scripts.filter((s) => !s.startsWith('v2/'))).toEqual([]);
  });

  test('its saved state is its own, and Reset clears only that', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    // Something a page with no prefix saved under the same name (the old Option A did; Version 1 now files its keys under flow-c:)
    await page.goto('/wireframes/index.html');
    await page.evaluate(() => { localStorage.setItem('tp-pick-v1', 'option-a'); localStorage.setItem('pv-viewer', 'kept'); });
    await page.goto(`${V2}?theme=hifi`);
    // Version 2 sees none of it, and writes under v2:
    expect(await page.evaluate(() => localStorage.getItem('tp-pick-v1'))).toBeNull();
    await page.evaluate(() => { localStorage.setItem('tp-pick-v1', 'v2'); sessionStorage.setItem('scratch', 'v2'); });
    const raw = await page.evaluate(() => [null, Object.keys(localStorage).sort(), Object.keys(sessionStorage)]);
    expect(raw[1]).toEqual(expect.arrayContaining(['tp-pick-v1', 'v2:tp-pick-v1']));
    expect(raw[2]).toContain('v2:scratch');
    // Reset clears Version 2's keys and leaves Option A's and the viewer's
    await Promise.all([page.waitForEvent('load'), page.locator('#tp-reset').click()]);
    const after = await page.evaluate(() => Object.keys(localStorage).sort());
    expect(after).not.toContain('v2:tp-pick-v1');
    expect(after).toContain('tp-pick-v1');
    expect(after).toContain('pv-viewer');
    expect(await page.evaluate(() => Object.keys(sessionStorage))).not.toContain('v2:scratch');
  });

  test('?reset clears only its own keys and drops itself from the address', async ({ page }) => {
    await page.goto(`${V2}?theme=hifi`);
    await page.evaluate(() => { localStorage.setItem('x', '1'); });
    await page.goto(`${V2}?theme=hifi&reset`);
    expect(await page.evaluate(() => localStorage.getItem('x'))).toBeNull();
    expect(new URL(page.url()).search).toBe('?theme=hifi');
  });

  // Options A to C link to Version 2 once, from the left panel above View on your phone, and not from their tabs
  test('Options A to C link to Version 2 only from the panel, one way', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    for (const q of ['', '?flow=a', '?flow=c']) {
      await page.goto(`${PAGE}${q}`);
      const links = page.locator('a[href*="prototype-pick-your-team-v2"]');
      await expect(links).toHaveCount(1);
      await expect(links.first()).toHaveText('Open Version 2');
      expect(await page.locator('.pv-tabs a[href*="prototype-pick-your-team-v2"]').count()).toBe(0);
    }
    await page.locator('.pv-v2link-go').click();
    await expect(page).toHaveURL(/prototype-pick-your-team\.html\?phase=1$/);
  });

  test('Reset prototype (the button beside the phone) clears the picked team and Your plan', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });   // the button sits beside the phone, so on a window that shows the viewer
    await page.goto(`${V2}?theme=hifi`);
    await page.locator('#v2-p1-pick [data-v2-team="Japan"]').click();
    await page.locator('#tp-reads [data-v2-add]').first().click();
    await expect(planBtn(page)).toBeVisible();
    await expect.poll(() => page.evaluate(() => { const r = JSON.parse(localStorage.getItem('tp-pick-v1')); return [r.picked.join(), r.added.length]; })).toEqual(['Japan', 1]);
    await Promise.all([page.waitForEvent('load'), page.locator('#tp-reset').click()]);
    await expect(page.locator('.tp-card2[aria-pressed="true"]')).toHaveCount(0);
    await expect(page.locator('#tp-reads [data-v2-add][aria-pressed="true"]')).toHaveCount(0);
    await expect(planBtn(page)).toBeHidden();
    expect(await page.evaluate(() => [window.v2Picker.state.picked.length, window.v2Saved.count(), localStorage.getItem('tp-pick-v1')])).toEqual([0, 0, null]);
  });
});
