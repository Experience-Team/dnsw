// The components page (public/wireframes/masters/index.html) and its test bed (masters/bed.html), 2 Dec 2026. The bed draws one
// master on its own, from the master itself, and saves only under its own mb: prefix; the page shows each master's settings as
// switches. The Sheet frame (masters/sheet-frame) is checked here as a person uses it, as Phase 2 and Experimental use their copies.
import { test, expect } from '@playwright/test';
import { settled } from './helpers.js';

const BED = ['where-the-matches', 'drop-goal', 'play-section', 'header', 'go-beyond', 'faqs', 'social', 'nsw-basemap', 'sheet-frame', 'section-links'];

for (const c of BED) {
  test(`test bed: ${c} draws on its own, from masters/, and saves only under mb:`, async ({ page: p }) => {
    await p.setViewportSize({ width: 390, height: 844 });
    const errs = [], loaded = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    p.on('request', (r) => { const u = new URL(r.url()).pathname; if (u.startsWith('/wireframes/')) loaded.push(u.slice('/wireframes/'.length)); });
    await p.goto(`/wireframes/masters/bed.html?phone&c=${c}`);
    await expect(p.locator(c === 'drop-goal' ? 'body button' : '#tp-phone *').first()).toBeAttached(); // Drop goal's bed is the game itself, written over the page
    await settled(p, c === 'drop-goal' ? 'body' : '#tp-phone');
    expect(errs).toEqual([]);
    // only the masters, the shared pictures and fonts, and Phase 1's base styles and data, which the bed draws in (read, never saved to)
    expect(loaded.filter((u) => !/^(masters\/|assets\/|v2\/)/.test(u))).toEqual([]);
    expect(loaded.some((u) => u.startsWith(`masters/${c}/`))).toBe(true);
    const keys = await p.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
    expect(keys.filter((k) => !k.startsWith('mb:'))).toEqual([]);
  });
}

test.describe('Sheet frame on the test bed', () => {
  test.beforeEach(async ({ page: p }) => {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto('/wireframes/masters/bed.html?phone&c=sheet-frame');
    await expect(p.locator('#tp-pm')).toBeVisible();
    await settled(p);
  });

  test('drill down and back, a change shows the Save bar, Save closes and focus returns to what opened it', async ({ page: p }) => {
    const sheet = p.locator('#tp-pm');
    // it opens on its own at the first level: close it, then open it as a person would
    await p.locator('[data-pm-close]').click();
    await expect(sheet).toBeHidden();
    const opener = p.locator('[data-mb-open="one"]');
    await opener.click();
    await expect(sheet).toBeVisible();
    await expect(p.locator('#tp-pm-kind')).toHaveText('Match');
    await expect(p.locator('[data-pm-back]')).toBeHidden();
    await expect(p.locator('.tp-pm-save')).toBeHidden();

    await p.waitForTimeout(200);
    await sheet.locator('[data-mb-change]').click();
    await expect(p.locator('.tp-pm-save')).toBeVisible();
    await expect(p.locator('.tp-pm-save-said')).toHaveText('Tickets marked for Japan v Samoa.');

    const h0 = (await sheet.boundingBox()).height;
    await p.waitForTimeout(200);
    await sheet.locator('#tp-pm-body [data-open="two"]').click();
    await expect(p.locator('#tp-pm-kind')).toHaveText('Where to watch in NSW');
    await expect(p.locator('[data-pm-back]')).toBeVisible();
    await expect(p.locator('.tp-pm-save')).toBeVisible(); // the bar stays while drilling down
    await settled(p);
    expect(Math.abs((await sheet.boundingBox()).height - h0)).toBeLessThan(2); // the sheet holds its height

    // a second change: the bar names the latest one
    await sheet.locator('[data-mb-change]').click();
    await expect(p.locator('.tp-pm-save-said')).toHaveText('Sample pub added to your plan.');

    await p.waitForTimeout(200);
    await p.locator('[data-pm-back]').click();
    await expect(p.locator('#tp-pm-kind')).toHaveText('Match');
    await expect(p.locator('[data-pm-back]')).toBeHidden();
    await settled(p);
    expect(await p.evaluate(() => document.activeElement.getAttribute('data-open'))).toBe('two');

    await p.waitForTimeout(200);
    await p.locator('[data-pm-save]').click();
    await expect(sheet).toBeHidden();
    expect(await p.evaluate(() => document.activeElement.getAttribute('data-mb-open'))).toBe('one');

    // opened again, the Save bar has gone
    await opener.click();
    await expect(sheet).toBeVisible();
    await expect(p.locator('.tp-pm-save')).toBeHidden();
  });

  test('Escape goes back one level; a tap outside closes the whole sheet', async ({ page: p }) => {
    await p.locator('#tp-pm-body [data-open="two"]').click();
    await expect(p.locator('#tp-pm-kind')).toHaveText('Where to watch in NSW');
    await settled(p);
    await p.keyboard.press('Escape');
    await expect(p.locator('#tp-pm-kind')).toHaveText('Match');
    await p.locator('#tp-pm-body [data-open="two"]').click();
    await expect(p.locator('[data-pm-back]')).toBeVisible();
    await settled(p);
    await p.mouse.click(195, 40); // the dark area above the sheet
    await expect(p.locator('#tp-pm')).toBeHidden();
  });

  test('?drill=1&save=1 opens one level down with the Save bar showing', async ({ page: p }) => {
    await p.goto('/wireframes/masters/bed.html?phone&c=sheet-frame&drill=1&save=1');
    await expect(p.locator('#tp-pm-kind')).toHaveText('Where to watch in NSW');
    await expect(p.locator('[data-pm-back]')).toBeVisible();
    await expect(p.locator('.tp-pm-save-said')).toHaveText('Sample pub added to your plan.');
  });
});

test.describe('The components page', () => {
  test('every master in prototypes.json has a card, and the page draws without errors', async ({ page: p }) => {
    await p.setViewportSize({ width: 1440, height: 900 });
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    await p.goto('/wireframes/masters/');
    await expect(p.locator('article.card').first()).toBeAttached();
    const cfg = await (await p.request.get('/wireframes/masters/prototypes.json')).json();
    const text = await p.locator('main, body').first().innerText();
    // each master is named on the page by its folder (masters/<name>/), in a card's notes
    const html = await p.content();
    const missing = Object.keys(cfg.components).filter((k) => !html.includes(`${k}/`));
    expect(missing).toEqual([]);
    expect(text.length).toBeGreaterThan(0);
    expect(errs).toEqual([]);
  });

  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`Sheet frame card at ${size.width}: each switch shows its view, and switching back returns to the first`, async ({ page: p }) => {
      await p.setViewportSize(size);
      await p.goto('/wireframes/masters/#sheet-frame');
      const card = p.locator('#sheet-frame');
      await card.scrollIntoViewIfNeeded();
      const shown = () => card.locator('.col:not(.pre) .open a').first();
      await expect(shown()).toHaveAttribute('href', /bed\.html\?phone&c=sheet-frame$/);
      const sw = card.locator('input[role=switch]');
      await expect(sw).toHaveCount(2);

      await sw.nth(0).click();
      await expect(shown()).toHaveAttribute('href', /c=sheet-frame&drill=1$/, { timeout: 20000 });
      const frame = card.locator('.col:not(.pre) iframe').first();
      await expect(frame).toBeAttached({ timeout: 15000 });
      await expect(frame.contentFrame().locator('[data-pm-back]')).toBeVisible({ timeout: 15000 });

      await sw.nth(1).click();
      await expect(shown()).toHaveAttribute('href', /c=sheet-frame&drill=1&save=1$/, { timeout: 20000 });
      await expect(card.locator('.col:not(.pre) iframe').first().contentFrame().locator('.tp-pm-save')).toBeVisible({ timeout: 15000 });

      await sw.nth(0).click(); await sw.nth(1).click();
      await expect(shown()).toHaveAttribute('href', /c=sheet-frame$/, { timeout: 20000 });
    });
  }
});
