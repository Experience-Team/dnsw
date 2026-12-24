// The prototype viewer (public/wireframes/prototype-pick-your-team.html, 25 Nov 2026): Phase 1 (Version 2) and Phase 2 as tabs of
// one page, each still its own page shown in a frame. The old Phase 2 (Version 1, frame #sh-f1) was archived on 4 Dec 2026, and
// Experimental (#sh-f3, the folder experimental/), the copy of it still worked on, took its name and ?phase=2 the same day. Smoke tests: the tabs, the full and reduced banner, the old
// addresses redirecting, and each version keeping its place when you tab away and back.
import { test, expect } from './helpers.js';

const VIEWER = '/wireframes/prototype-pick-your-team.html';
const tab = (page, n) => page.locator(`.sh-tab[data-version="${n}"]`);
const frame = (page, n) => page.frameLocator(`#sh-f${n}`);
// Since 14 Dec 2026 a wide window opens on desktop: the version's page with ?desktop in a frame (#pv-desk) beside the panel.
// &review=phone shows the phone in the frame instead, as before
const desk = (page, n) => frame(page, n).frameLocator('#pv-desk');
const EX = /experimental\/frame\.html(?![^#]*\binner\b)/, V2F = /v2-frame\.html(?![^#]*\binner\b)/; // the version's page, not its desktop frame

test.describe('Prototype viewer', () => {
  test.beforeEach(async ({ page }) => { await page.setViewportSize({ width: 1280, height: 900 }); });

  test('opens on Phase 1 (Version 2), first in the nav, with each prototype saying what it has', async ({ page }) => {
    await page.goto(VIEWER);
    await expect(page).toHaveURL(/prototype-pick-your-team\.html\?phase=1$/);
    expect(await page.locator('.sh-tab').evaluateAll((a) => a.map((e) => e.querySelector('.sh-tab-t').textContent))).toEqual(['Phase 1', 'Phase 2']);
    await expect(tab(page, 2)).toHaveAttribute('aria-current', 'page');
    await expect(tab(page, 2)).toContainText('Simplified version that we could release sooner');
    await expect(tab(page, 1)).toHaveCount(0);                                   // Phase 2, archived 4 Dec 2026
    await expect(page.locator('#sh-f1')).toHaveCount(0);
    // Phase 2 (Experimental from 30 Nov to 4 Dec 2026) is a link to its own copy of the old Phase 2
    await expect(tab(page, 3)).toHaveAttribute('href', '?phase=2');
    await expect(tab(page, 3)).toContainText('Phase 2');
    await expect(tab(page, 3)).toContainText('Contains the full functionality of the trip planner');
    expect(await tab(page, 3).evaluate((e) => e.tagName)).toBe('A');
    await expect(page.locator('#sh-note')).toHaveText(/Simplified version that we could release sooner/);
    await expect(desk(page, 2).locator('#tp-phone')).toBeVisible();
    await expect(frame(page, 2).locator('#tp-phone')).toBeHidden();             // desktop, not the phone
    // Phase 2 is not loaded until its tab is opened
    expect(await page.locator('#sh-f3').getAttribute('src')).toBeNull();
  });

  test('?phase=2 opens Phase 2, the copy of the old Phase 2 in experimental/, which files its saves under its own prefix and shares no file with the others', async ({ page }) => {
    await page.goto(VIEWER + '?phase=2&reset');
    await expect(tab(page, 3)).toHaveAttribute('aria-current', 'page');
    await expect(desk(page, 3).locator('#v1-p-team')).toBeVisible();           // Phase 2's Home, in its own folder
    expect(await page.locator('#sh-f2').getAttribute('src')).toBeNull();
    await desk(page, 3).locator('#v1-p-pick button').first().press('Enter'); // the next card in the fan covers most of it
    await expect(desk(page, 3).locator('#v1-p-pick button').first()).toHaveAttribute('aria-pressed', 'true');
    await expect(desk(page, 3).locator('.deal-choice').first()).toHaveAttribute('aria-pressed', 'false');
    await expect(desk(page, 3).locator('.deal-review')).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => Object.keys(localStorage).some((k) => k.startsWith('exp:')))).toBe(true);
    const keys = await page.evaluate(() => Object.keys(localStorage));
    expect(keys.some((k) => k.startsWith('exp:'))).toBe(true);
    expect(keys.some((k) => k.startsWith('flow-c:') || k.startsWith('v2:'))).toBe(false);
    // everything the page loads comes from its own folder
    const srcs = await frame(page, 3).locator('html').evaluate(() => [...document.querySelectorAll('script[src], link[rel=stylesheet]')].map((e) => e.getAttribute('src') || e.getAttribute('href')));
    expect(srcs.filter((u) => !/^https?:/.test(u) && /^\.\.\//.test(u))).toEqual([]);
  });

  // Experimental took the name Phase 2 on 4 Dec 2026: a link shared before then (?phase=experimental) opens it as ?phase=2
  test('?phase=experimental, an old Experimental link, opens Phase 2 and leaves Phase 1 unloaded', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2`);
    await expect(page).toHaveURL(/prototype-pick-your-team\.html\?phase=2$/);
    await expect(tab(page, 3)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#sh-note')).toHaveText(/Contains the full functionality of the trip planner/);
    await expect(desk(page, 3).locator('#tp-phone')).toBeVisible();
    expect(await page.locator('#sh-f2').getAttribute('src')).toBeNull();
  });

  // 29 Nov 2026 (Figma 544:5117, 544:7530): the description of each prototype moved into its annotations
  // Phase 1 has no description since 4 Dec 2026 (its old Version 2 text was removed, asked for), so it gets no About block
  test('the description is in the annotations: out of sight until Annotations is on, and only the shown prototype keeps its row', async ({ page }) => {
    for (const n of [2, 3]) {
      await page.goto(`${VIEWER}?phase=${({ 2: '1', 3: '2' })[n]}`);
      const f = frame(page, n);
      await expect(desk(page, n).locator('#tp-phone')).toBeVisible();
      await expect(f.locator('.sh-about')).toBeHidden();                       // annotations off: no description beside the panel
      await expect(page.locator('.sh-tab:visible')).toHaveCount(2);              // Phase 1, Phase 2
      await f.locator('#cn-notes-toggle').click();
      if (n === 2) await expect(f.locator('.sh-about')).toHaveCount(0);
      else {
        await expect(f.locator('#cn-notes .sh-about')).toBeVisible();
        await expect(f.locator('#cn-notes .sh-about')).toContainText('Phone size only');
      }
      await expect(page.locator('.sh-tab:visible')).toHaveCount(1);
      await expect(tab(page, n)).toBeVisible();
      // 15 Dec 2026: the annotations run to the foot of the panel, and the links below them step aside
      await expect(f.locator('#sh-links')).toBeHidden();
      await expect(f.locator('#pv-qr')).toBeHidden();
      const [notesBox, sideBox] = await Promise.all([f.locator('#cn-notes').boundingBox(), f.locator('.pv-side').boundingBox()]);
      expect(Math.abs(notesBox.y + notesBox.height - (sideBox.y + sideBox.height))).toBeLessThanOrEqual(1);
      await f.locator('#cn-notes-toggle').click();
      await expect(page.locator('.sh-tab:visible')).toHaveCount(2);
      await expect(f.locator('#sh-links')).toBeVisible();
      await expect(f.locator('#pv-qr')).toBeVisible();
    }
  });

  test('?phase=1 opens Phase 1 and leaves Phase 2 unloaded', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=1`);
    await expect(tab(page, 2)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#sh-note')).toHaveText(/Simplified version that we could release sooner/);
    await expect(desk(page, 2).locator('#tp-phone')).toBeVisible();
    expect(await page.locator('#sh-f3').getAttribute('src')).toBeNull();
  });

  // Old ?version= links (30 Nov 2026) are rewritten to the nav names: version 2 was Phase 1, 3 is Phase 2. Flags and the #hash carry on.
  // The old Phase 2's ?version=1 opens Phase 2, as do Experimental's ?phase=experimental links (4 Dec 2026)
  for (const [from, to, n] of [
    ['?version=1', '?phase=2', 3], ['?version=2', '?phase=1', 2], ['?version=3', '?phase=2', 3],
    ['?version=1&theme=hifi&phone', '?phase=2&theme=hifi&phone', 3], ['?theme=hifi&version=2&view=kick', '?phase=1&theme=hifi&view=kick', 2],
    ['?version=9', '?phase=1', 2], ['?phase=nonsense', '?phase=1', 2], ['?phase=Experimental', '?phase=2', 3],
    ['?phase=experimental', '?phase=2', 3], ['?phase=2&version=2', '?phase=2', 3],
  ]) {
    test(`${from} is rewritten to ${to}`, async ({ page }) => {
      await page.goto(`${VIEWER}${from}#tp-ov`);
      await expect(page).toHaveURL(new RegExp(`prototype-pick-your-team\\.html${to.replace(/[?&]/g, (c) => '\\' + c)}#tp-ov$`));
      await expect(tab(page, n)).toHaveAttribute('aria-current', 'page');
    });
  }

  // Old addresses: every flag and the #hash carry on; ?flow= is dropped (Version 1 is what was Option C)
  for (const [from, to] of [
    [`${VIEWER}`, '?phase=1'],
    [`${VIEWER}?flow=a`, '?phase=1'],
    [`${VIEWER}?flow=c&phone&theme=hifi`, '?phase=1&phone&theme=hifi'],
    [`${VIEWER}?theme=hifi&flow=a&reset`, '?phase=1&theme=hifi&reset'],
    ['/wireframes/prototype-pick-your-team-v2.html', '?phase=1'],
    ['/wireframes/prototype-pick-your-team-v2.html?phone&theme=hifi', '?phase=1&phone&theme=hifi'],
    ['/wireframes/prototype-pick-your-team-v2.html?view=kick&team=Japan', '?phase=1&view=kick&team=Japan'],
  ]) {
    test(`${from} lands on ${to}`, async ({ page }) => {
      await page.goto(`${from}#tp-ov`);
      await expect(page).toHaveURL(new RegExp(`prototype-pick-your-team\\.html${to.replace(/[?&]/g, (c) => '\\' + c)}#tp-ov$`));
      const n = to.includes('phase=1') ? 2 : 3;
      await expect(tab(page, n)).toHaveAttribute('aria-current', 'page');
    });
  }

  test('tabbing keeps each version where it was, and the URL follows the tab', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2&theme=hifi`);
    await expect(desk(page, 3).locator('#tp-phone')).toBeVisible();
    await page.frame({ url: EX }).evaluate(() => { window.__mark = 'ex'; });
    await tab(page, 2).click();
    await expect(page).toHaveURL(/\?phase=1&theme=hifi$/);
    await expect(tab(page, 2)).toHaveAttribute('aria-current', 'page');
    await expect(desk(page, 2).locator('#tp-phone')).toBeVisible();
    await expect(page.locator('#sh-f3')).toHaveJSProperty('inert', true);
    await expect(page.locator('#sh-f2')).toHaveJSProperty('inert', false);
    await page.frame({ url: V2F }).evaluate(() => { window.__mark = 'v2'; });
    await tab(page, 3).click();
    await expect(page).toHaveURL(/\?phase=2&theme=hifi$/);
    expect(await page.frame({ url: EX }).evaluate(() => window.__mark)).toBe('ex');
    expect(await page.frame({ url: V2F }).evaluate(() => window.__mark)).toBe('v2');
    await expect(page.locator('#sh-note')).toHaveText(/Contains the full functionality of the trip planner/);
  });

  test('inside the viewer each version drops its own tabs and cross links', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2`);
    await tab(page, 2).click();
    await expect(desk(page, 2).locator('#tp-phone')).toBeVisible();
    await expect(frame(page, 3).locator('.pv-tabs')).toBeHidden();
    await expect(frame(page, 3).locator('.pv-v2link')).toBeHidden();
    await expect(frame(page, 2).locator('.pv-tabs')).toBeHidden();
    await expect(frame(page, 2).locator('.v2-v1link')).toHaveCount(0);   // Phase 1's Open Version 1 went with Phase 2 (4 Dec 2026)
  });

  // 15 Dec 2026: Reset and Open in desktop beside the phone are gone from the viewer; the column has them
  test('the phone in the viewer has no buttons of its own beside it', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2&review=phone`);
    await expect(frame(page, 3).locator('#tp-phone')).toBeVisible();
    await expect(frame(page, 3).locator('.pv-frame-tools')).toBeHidden();
    await tab(page, 2).click();
    await expect(frame(page, 2).locator('#tp-phone')).toBeVisible();
    await expect(frame(page, 2).locator('.pv-frame-tools')).toBeHidden();
  });

  // 14 Dec 2026 (Figma 643:728): desktop beside the panel by default; the phone and desktop buttons switch in place, the
  // address follows (&review=phone for the phone), the tabs keep the view, and focus lands on the button that switches back
  test('desktop and phone in the frame: the buttons switch in place, the address and the tabs follow', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2&team=Japan`);
    await expect(desk(page, 3).locator('#tp-phone')).toBeVisible();
    // The desktop page has no buttons of its own (15 Dec 2026): Phone and Reset are in the viewer's column, and no Settings menu
    await expect(desk(page, 3).locator('.tp-dev-rev')).toHaveCount(0);
    await expect(desk(page, 3).locator('#tp-dev-set')).toHaveCount(0);
    await page.locator('#sh-rail-view').click();
    await expect(page).toHaveURL(/\?phase=2&team=Japan&review=phone$/);
    await expect(frame(page, 3).locator('#tp-phone')).toBeVisible();
    await expect(frame(page, 3).locator('#pv-desk')).toHaveCount(0);
    await expect(page.locator('#sh-rail-view')).toBeFocused();
    await tab(page, 2).click();
    await expect(page).toHaveURL(/\?phase=1&team=Japan&review=phone$/);
    await expect(frame(page, 2).locator('#tp-phone')).toBeVisible();
    await page.locator('#sh-rail-view').click();
    await expect(page).toHaveURL(/\?phase=1&team=Japan$/);
    expect(page.context().pages()).toHaveLength(1);                            // in place, not a new tab
    await expect(desk(page, 2).locator('#tp-phone')).toBeVisible();
    await expect(page.locator('#sh-rail-view')).toBeFocused();
    await tab(page, 3).click();                                                 // Phase 2 opens again on desktop
    await expect(desk(page, 3).locator('#tp-phone')).toBeVisible();
  });

  // Under 1024px of stage (a 1280 window less the 348 panel) the desktop page is laid out at 1024 and scaled to fit
  test('desktop in the frame fills the stage, scaled down where the stage is narrower than the desktop layout', async ({ page }) => {
    for (const [w, h, scaled] of [[1512, 772, false], [1280, 800, true]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${VIEWER}?phase=2`);
      await expect(desk(page, 3).locator('#tp-phone')).toBeVisible();
      const m = await page.frame({ url: EX }).evaluate(() => {
        const box = document.querySelector('.pv-desk-box').getBoundingClientRect(), f = document.getElementById('pv-desk'), r = f.getBoundingClientRect();
        return { left: box.left, w: Math.round(r.width), boxW: Math.round(box.width), h: Math.round(r.height), boxH: Math.round(box.height), inner: f.contentWindow.innerWidth };
      });
      expect(m.left).toBe(382);                                           // the panel, then the 34px column
      expect(m.w).toBe(m.boxW);
      expect(m.h).toBe(m.boxH);
      if (scaled) expect(m.inner).toBe(1024); else expect(m.inner).toBe(m.boxW);
    }
  });

  // 15 Dec 2026: the panel folds into a 34px column of icons (Expand, Reset, Phone or Desktop), remembered on reload
  // Each phase starts with fresh storage. Reload only after collapsing to check persistence.
  for (const [phase, n] of [[1, 2], [2, 3]]) {
    test(`Phase ${phase}: the panel collapses into a 34px column and opens again`, async ({ page }) => {
      await page.goto(`${VIEWER}?phase=${phase}`);
      const f = frame(page, n), side = f.locator('.pv-side');
      await expect(desk(page, n).locator('#tp-phone')).toBeVisible();
      await expect(page.locator('#sh-rail-reset')).toBeVisible();                // the column shows whether the panel is open or not
      expect(Math.round((await page.locator('.sh-rail').boundingBox()).width)).toBe(34);
      expect(Math.round((await side.boundingBox()).x)).toBe(0);
      // Wait for layout inside the frame, then verify the rendered width in the viewer.
      const expectWidth = async (width) => {
        await expect(side).toHaveJSProperty('offsetWidth', width);
        expect(Math.round((await side.boundingBox()).width)).toBe(width);
      };
      const railLeft = async () => Math.round((await page.locator('.sh-rail').boundingBox()).x);
      expect(await railLeft()).toBe(348);
      await page.locator('#sh-collapse').click();
      await expect(page.locator('#sh-collapse')).toHaveAttribute('aria-expanded', 'false');
      await expectWidth(0);
      await expect.poll(railLeft).toBe(0);
      await expect(f.locator('#cn-notes-toggle')).toBeHidden();
      await expect(page.locator('#sh-rail-reset')).toBeVisible();
      await expect(page.locator('#sh-rail-view')).toHaveAttribute('aria-label', 'Switch to phone');
      await page.reload();
      await expectWidth(0);
      await page.locator('#sh-rail-view').click();
      await expect(page).toHaveURL(/review=phone/);
      await expect(page.locator('#sh-rail-view')).toHaveAttribute('aria-label', 'Switch to desktop');
      await expectWidth(0);
      await page.locator('#sh-collapse').click();
      await expectWidth(348);
      await expect.poll(railLeft).toBe(348);
      await expect(f.locator('#cn-notes-toggle')).toBeVisible();
    });
  }

  // 24 Dec 2026: the fold resizes the desktop page on every frame, and Phase 2 measured its hidden team fan each time, which froze
  // the viewer for a second or more (and made the test above time out). Hidden, the fan is left alone; shown, it takes its new width
  test('Phase 2: folding the panel leaves the hidden team fan alone, and it fits once shown', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2`);
    const d = desk(page, 3), wrap = d.locator('#tp-fan2-wrap');
    await expect(d.locator('#tp-phone')).toBeVisible();
    await expect(wrap).toBeHidden();
    await page.waitForLoadState('load');
    await wrap.evaluate(async (w) => { await document.fonts.ready; window.__fan = 0; window.__sizes = 0; window.addEventListener('resize', () => { window.__sizes++; }); new MutationObserver((l) => { window.__fan += l.length; }).observe(w, { subtree: true, childList: true, attributes: true, characterData: true }); });
    await page.locator('#sh-collapse').click();
    await expect.poll(async () => Math.round((await page.locator('.sh-rail').boundingBox()).x)).toBe(0);
    await expect.poll(() => wrap.evaluate(() => window.__sizes)).toBeGreaterThan(0);
    expect(await wrap.evaluate(() => window.__fan)).toBe(0);
    await d.getByText('Plan your 3rd half', { exact: true }).first().click();
    await expect(wrap).toBeVisible();
    await expect.poll(() => wrap.evaluate((w) => {
      const box = w.getBoundingClientRect();
      return [...w.querySelectorAll('.tp-card2')].filter((c) => { const r = c.getBoundingClientRect(); return !r.width || r.left < box.left - 12 || r.right > box.right + 12; }).length;
    })).toBe(0);
  });

  // 19 Dec 2026: while collapsed, the column carries P1 and P2 below a rule; the one showing is marked
  test('the collapsed column switches between Phase 1 and Phase 2', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=1`);
    await page.evaluate(() => localStorage.removeItem('sh:panel'));
    await page.reload();
    const p1 = page.locator('.sh-rail-ph[data-version="2"]'), p2 = page.locator('.sh-rail-ph[data-version="3"]');
    await expect(p1).toBeHidden();                                           // the panel's own rows do this while it is open
    await page.locator('#sh-collapse').click();
    await expect(page.locator('.sh-rail-rule')).toBeVisible();
    await expect(p1).toHaveAttribute('aria-current', 'page');
    await p2.click();
    await expect(page).toHaveURL(/phase=2/);
    await expect(p2).toHaveAttribute('aria-current', 'page');
    await expect(p1).not.toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#sh-f3')).not.toHaveAttribute('inert', '');
    await p1.click();
    await expect(page).toHaveURL(/phase=1/);
    await expect(page.locator('#sh-f2')).not.toHaveAttribute('inert', '');
    await page.locator('#sh-collapse').click();
    await expect(p1).toBeHidden();
    await page.evaluate(() => localStorage.removeItem('sh:panel'));
  });

  // The annotations in the panel point at the desktop page beside it
  test('on desktop the annotations badge the desktop page', async ({ page }) => {
    for (const n of [2, 3]) {
      await page.goto(`${VIEWER}?phase=${({ 2: '1', 3: '2' })[n]}`);
      await expect(desk(page, n).locator('#tp-phone')).toBeVisible();
      await frame(page, n).locator('#cn-notes-toggle').click();
      await expect(desk(page, n).locator('.cn-badge').first()).toBeVisible();
      const [badges, notes] = await Promise.all([desk(page, n).locator('.cn-badge').count(), frame(page, n).locator('#cn-notes-list > li').count()]);
      expect(badges).toBeGreaterThan(0);
      expect(badges).toBe(notes);
      await frame(page, n).locator('#cn-notes-toggle').click();
      await expect(desk(page, n).locator('.cn-badge')).toHaveCount(0);
    }
  });

  // Last updated (14 Dec 2026): a badge under the title from last-updated.json, the day in Sydney time. Switched off
  // (18 Dec 2026, to come back next year): SHOW_UPDATED in the viewer is false, so the row stays hidden even with a date.
  // When it comes back, restore this test from git history (it checked 2:53 pm UTC on 13 Dec reads Updated 14 Dec 2026)
  test('the last updated badge is switched off: no date row under the title', async ({ page }) => {
    await page.route('**/wireframes/last-updated.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ updated: '2026-12-13T14:53:00Z' }) }));
    await page.goto(`${VIEWER}?phase=2`);
    await expect(page.locator('#sh-updated')).toBeHidden();
    await expect(page.locator('#sh-updated-b')).toHaveText('');
  });

  // The views without the frame: &phone and &desktop fill the window, with the Settings menu
  test('&desktop is the desktop layout on its own, with the Settings menu', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${VIEWER}?phase=2&desktop`);
    await expect(page.locator('.sh-bar')).toBeHidden();
    await expect(frame(page, 3).locator('#tp-dev-set')).toBeVisible();
    await expect(frame(page, 3).locator('#pv-desk')).toHaveCount(0);
    expect(await page.frame({ url: EX }).evaluate(() => document.documentElement.classList.contains('pv-device'))).toBe(true);
  });

  test('on a phone the tabs, tags and line fit on 390 wide, with nothing scrolling sideways', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${VIEWER}?phase=2&theme=hifi`);
    for (const n of [2, 3]) {
      await tab(page, n).click();
      const m = await page.evaluate(() => {
        const note = document.getElementById('sh-note');
        return { page: document.documentElement.scrollWidth - innerWidth, note: note.scrollWidth - note.clientWidth,
          tags: [...document.querySelectorAll('.sh-tag')].map((t) => t.getBoundingClientRect().right <= t.closest('.sh-tab').getBoundingClientRect().right) };
      });
      expect(m.page).toBeLessThanOrEqual(0);
      expect(m.note).toBeLessThanOrEqual(0);
      expect(m.tags.every(Boolean)).toBe(true);
    }
  });
  // On a phone (or ?phone) there is no bar (30 Nov 2026): the version fills the screen and the prototypes are in its Settings
  // menu (the cog), above Reset prototype, the one showing ticked
  const cog = (page, n) => frame(page, n).locator('#tp-dev-set');
  const picks = (page, n) => frame(page, n).locator('#tp-dev-menu [data-shell]');
  test('a phone view has no bar, and the Settings menu switches prototype', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${VIEWER}?phase=1&phone`);
    await expect(frame(page, 2).locator('#tp-phone')).toBeVisible();
    await expect(page.locator('.sh-bar')).toBeHidden();
    expect(await page.evaluate(() => Math.round(document.getElementById('sh-f2').getBoundingClientRect().top))).toBe(0);
    await cog(page, 2).click();
    await expect(picks(page, 2)).toHaveText(['Phase 1', 'Phase 2']);
    await expect(picks(page, 2).nth(0)).toHaveAttribute('aria-current', 'page');
    await expect(frame(page, 2).locator('#tp-dev-menu #tp-reset')).toBeVisible();
    // Picking the one showing only closes the menu
    await picks(page, 2).nth(0).click();
    await expect(frame(page, 2).locator('#tp-dev-menu')).toBeHidden();
    // Picking another shows it, with focus on its own cog, and the address follows
    await cog(page, 2).click();
    await picks(page, 2).nth(1).click();
    await expect(frame(page, 3).locator('#tp-phone')).toBeVisible();
    await expect(page).toHaveURL(/phase=2/);
    await expect(cog(page, 3)).toBeFocused();
    await cog(page, 3).click();
    await expect(picks(page, 3).nth(1)).toHaveAttribute('aria-current', 'page');
    // Back to a version already open: its menu ticks it, not the one it showed when it was built
    await picks(page, 3).nth(0).click();
    await expect(frame(page, 2).locator('#tp-phone')).toBeVisible();
    await expect(page).toHaveURL(/phase=1/);
    await cog(page, 2).click();
    await expect(picks(page, 2).nth(0)).toHaveAttribute('aria-current', 'page');
    await expect(picks(page, 2).nth(1)).not.toHaveAttribute('aria-current', 'page');
  });

  test('the bar stays put when the version is not filling the screen (a desktop window)', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2&theme=hifi&review=phone`);
    await expect(frame(page, 3).locator('#tp-phone')).toBeVisible();
    await page.frame({ url: EX }).evaluate(() => { document.querySelector('.tp-body').scrollTop = 800; });
    await page.waitForTimeout(600);
    expect((await page.evaluate(() => document.body.style.getPropertyValue('--sh-off'))) || '0px').toBe('0px');
  });
  // The bar must never take height from the phone window: over the top of the version's left panel in a window that
  // shows the viewer, one short row above a phone view that fills its window
  test('in a window that shows the viewer the bar sits over the left panel and the phone gets the whole height', async ({ page }) => {
    for (const [w, h, panel] of [[1518, 832, 348], [1280, 800, 348], [940, 700, 348], [896, 865, 348]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto(`${VIEWER}?phase=2&theme=hifi&review=phone`);
      await expect(frame(page, 3).locator('#tp-phone')).toBeVisible();
      const m = await page.evaluate(() => {
        const fr = document.getElementById('sh-f3'), f = fr.contentDocument, bar = document.querySelector('.sh-bar').getBoundingClientRect();
        const ph = f.getElementById('tp-phone').getBoundingClientRect(), c = f.querySelector('.pv-concept').getBoundingClientRect();
        return { frameTop: fr.getBoundingClientRect().top, frameH: fr.getBoundingClientRect().height, barW: bar.width, barBottom: bar.bottom, conceptTop: c.top, phoneBottomGap: fr.getBoundingClientRect().height - ph.bottom };
      });
      expect(m.frameTop).toBe(0);
      expect(m.frameH).toBe(h);
      expect(m.barW).toBe(panel);
      expect(m.conceptTop).toBeGreaterThanOrEqual(m.barBottom - 1); // the panel's text starts below the bar
      expect(m.phoneBottomGap).toBeLessThanOrEqual(40);              // the phone runs to the foot of the window
    }
  });

  test('a phone view that fills a wide window has no bar either', async ({ page }) => {
    await page.goto(`${VIEWER}?phase=2&phone`);
    await expect(frame(page, 3).locator('#tp-phone')).toBeVisible();
    await expect(page.locator('.sh-bar')).toBeHidden();
    expect(await page.evaluate(() => document.getElementById('sh-f3').getBoundingClientRect().top)).toBe(0);
    await cog(page, 3).click();
    await expect(picks(page, 3)).toHaveText(['Phase 1', 'Phase 2']);
  });
  // The phone sits in a phone (a 7px grey body, rounded corners, side buttons) in the desktop viewer; the screen inside is as
  // tall as it was without the phone, so the frame never shortens it; a phone view has none
  test('the desktop viewer draws the phone in a phone and the screen is not shortened', async ({ page }) => {
    for (const version of [2, 3]) {
      for (const [w, h] of [[1518, 832], [1280, 800]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.goto(`${VIEWER}?theme=hifi&review=phone&phase=${({ 2: '1', 3: '2' })[version]}`);
        await expect(frame(page, version).locator('#tp-phone')).toBeVisible();
        const m = await page.evaluate(() => {
          const f = document.querySelector('.sh-frame:not([inert])').contentDocument, body = f.querySelector('.pv-phone'), c = getComputedStyle(body), scr = f.getElementById('tp-phone').getBoundingClientRect(), outer = body.getBoundingClientRect();
          return { pad: c.paddingLeft, radius: c.borderTopLeftRadius, bg: c.backgroundColor, screenW: Math.round(scr.width), screenH: Math.round(scr.height), inset: Math.round(scr.left - outer.left), buttons: getComputedStyle(body, '::before').content };
        });
        expect(m.pad).toBe('7px');
        expect(m.radius).toBe('55px');
        expect(m.bg).toBe('rgb(83, 83, 83)');
        expect(m.buttons).not.toBe('none'); // the side buttons
        expect(m.screenW).toBe(390);
        expect(m.inset).toBe(7);
        expect(m.screenH).toBe(h - 64);     // what it was before the phone: the window less 32px above and below
      }
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${VIEWER}?phase=2&theme=hifi&phone`);
    await expect(frame(page, 3).locator('#tp-phone')).toBeVisible();
    expect(await page.evaluate(() => { const f = document.querySelector('.sh-frame:not([inert])').contentDocument, b = f.querySelector('.pv-phone'); return b ? getComputedStyle(b).paddingLeft : '0px'; })).toBe('0px');
  });
});
