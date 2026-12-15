// Shared steps for the regression suite. Everything finds the prototype's controls by their existing ids, classes and
// accessible names; nothing in the prototype exists only for these tests.
import { test as base, expect } from '@playwright/test';

// Version 1's page and the steps that drove it (open, goPlan, fcStep and the rest) went when Phase 2 was archived (4 Dec 2026)
// Phone widths, each with a real phone's height (iPhone 12 to 15, and a first iPhone SE)
export const SIZES = { 390: 844, 320: 568 };
// The moment the page thinks it is (Sydney time), so the countdown and the map's daily order never change
export const NOW = '2026-11-23T10:00:00+11:00';

// Runs in the page (and its frames) before any of its scripts: the clock starts at NOW and runs on from there (as
// ?tp-now does), and Math.random is seeded, so every run draws the same numbers.
function initScript(now) {
  const offset = Date.parse(now) - Date.now();
  const Real = Date;
  function Fake(...a) { return a.length ? new Real(...a) : new Real(Real.now() + offset); }
  Fake.prototype = Real.prototype;
  Fake.now = () => Real.now() + offset;
  Fake.parse = Real.parse; Fake.UTC = Real.UTC;
  globalThis.Date = Fake;
  let s = 20271001;
  Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

// Every test fails on a console error or an uncaught error in the page or its frames
export const test = base.extend({
  page: async ({ page }, use, testInfo) => {
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`uncaught: ${e.message}`));
    await page.addInitScript(initScript, NOW);
    await use(page);
    if (errors.length) {
      testInfo.annotations.push({ type: 'console errors', description: errors.join('\n') });
      expect(errors, 'The page logged errors').toEqual([]);
    }
  },
});
export { expect };

export const phone = (page) => page.locator('#tp-phone');
export const card = (page, name) => page.locator('#tp-phone .tp-card2', { hasText: name }).first();

// Waits until fonts have loaded, images in view have decoded and nothing is animating
export async function settle(page) {
  // The pointer stays where the last click landed; move it off the page so nothing shows a hover state
  await page.mouse.move(-10, -10);
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    for (let i = 0; i < 120; i++) {
      const busy = document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity);
      const imgs = [...document.images].filter((im) => im.loading !== 'lazy' && !im.complete);
      if (!busy && !imgs.length) break;
      await frame();
    }
    await frame(); await frame();
  });
  // Scripted motion (a card gliding, the map's camera moving its pins) sets inline styles on timers and animation
  // frames, not CSS animations: wait until no inline style or scroll position in the phone has changed for 400ms
  await page.waitForTimeout(300);
  await page.evaluate(async () => {
    const read = () => {
      const ph = document.getElementById('tp-phone'); if (!ph) return '';
      const els = ph.querySelectorAll('[style]');
      let s = '';
      for (const el of els) s += el.getAttribute('style') + '|';
      for (const el of ph.querySelectorAll('*')) if (el.scrollTop || el.scrollLeft) s += el.scrollTop + ',' + el.scrollLeft + '|';
      // Layout still moving (a line growing in, a panel opening) shows as a landmark changing place or size
      for (const el of ph.querySelectorAll('[id], section, h2, h3')) { const r = el.getBoundingClientRect(); s += r.top + ',' + r.height + '|'; }
      return s;
    };
    let last = read(), still = 0;
    for (let i = 0; i < 60 && still < 4; i++) {
      await new Promise((r) => setTimeout(r, 100));
      const now = read();
      still = now === last ? still + 1 : 0;
      last = now;
    }
  });
}

// Waits until what is inside `sel` (the phone by default) has stopped moving: the place and size of every landmark and list
// item, every inline style (scripted motion), every scroll position and every finite animation have held still for `quiet` ms.
// Use it in place of a fixed wait before measuring layout (2 Dec 2026: fixed waits were too short on a slow CI machine and too
// long everywhere else). A wait that checks that nothing happens for a while, or that acts at a person's pace, stays fixed.
export async function settled(page, sel = '#tp-phone', { quiet = 300, timeout = 8000 } = {}) {
  await page.evaluate(async ({ sel, quiet, timeout }) => {
    const read = () => {
      const root = document.querySelector(sel); if (!root) return '';
      let s = '';
      const all = [root, ...root.querySelectorAll('[id], section, h2, h3, li, [style]')];
      for (const el of all) { const r = el.getBoundingClientRect(); s += Math.round(r.left * 2) + ',' + Math.round(r.top * 2) + ',' + Math.round(r.width * 2) + ',' + Math.round(r.height * 2) + (el.getAttribute('style') || '') + '|'; }
      for (const el of [root, ...root.querySelectorAll('*')]) if (el.scrollTop || el.scrollLeft) s += el.scrollTop + ',' + el.scrollLeft + '|';
      const moving = document.getAnimations().some((a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity);
      return s + (moving ? Math.random() : '');
    };
    const start = performance.now();
    let last = read(), since = performance.now();
    while (performance.now() - start < timeout) {
      await new Promise((r) => setTimeout(r, 50));
      const now = read();
      if (now !== last) { last = now; since = performance.now(); } else if (performance.now() - since >= quiet) return;
    }
  }, { sel, quiet, timeout });
}

export async function pick(page, name) {
  await card(page, name).click();
  await settle(page);
}

export async function picked(page) {
  // the card's label adds ", plays in NSW" for a team with a match in NSW (always, since 26 Nov 2026): the name is what is asked
  return page.locator('#tp-phone .tp-card2[aria-pressed="true"]').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label').replace(/, plays in NSW$/, '')));
}

// The team fan (masters/team-fan, 16 Dec 2026): on desktop the cards overlap, so a person clicks the part of a card that shows.
// This finds a point on the card that is not covered and clicks there, as the mouse would.
export async function fanClick(page, loc) {
  await loc.scrollIntoViewIfNeeded();
  const pt = await loc.evaluate((el) => {
    const r = el.getBoundingClientRect();
    for (let y = r.top + 6; y < r.bottom; y += 6) for (let x = r.left + 6; x < r.right; x += 6) {
      const at = document.elementFromPoint(x, y); if (at && at.closest('.tf-card') === el) return { x, y };
    }
    return null;
  });
  if (!pt) throw new Error('no visible part of the card to click');
  await page.mouse.move(pt.x, pt.y, { steps: 4 });
  await page.mouse.click(pt.x, pt.y);
}
