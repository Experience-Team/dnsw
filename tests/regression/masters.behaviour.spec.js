// The components page (public/wireframes/masters/index.html) and its test bed (masters/bed.html), 2 Dec 2026. The bed draws one
// master on its own, from the master itself, and saves only under its own mb: prefix; the page shows each master's settings as
// switches. The Sheet frame (masters/sheet-frame) is checked here as a person uses it, as Phase 2 and Experimental use their copies.
import { test, expect } from '@playwright/test';
import { settled } from './helpers.js';

const BED = ['where-the-matches', 'drop-goal', 'play-section', 'header', 'go-beyond', 'faqs', 'social', 'nsw-basemap', 'sheet-frame', 'section-links', 'plan-day'];
// A master only Phase 2 has is drawn in Phase 2's page styles (prototypes.json, "bed"), read from its folder, never saved to
const PHASE2_BED = ['plan-day'];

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
    const base = PHASE2_BED.includes(c) ? /^(masters\/|assets\/|v2\/|experimental\/)/ : /^(masters\/|assets\/|v2\/)/;
    expect(loaded.filter((u) => !base.test(u))).toEqual([]);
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

// 10 Dec 2026, asked for: the plan's day as a master, with every way a day can look on a switch or a list
test.describe('Plan day on the test bed', () => {
  const draw = async (p, q) => {
    await p.goto(`/wireframes/masters/bed.html?phone&c=plan-day${q ? '&' + q : ''}`);
    await expect(p.locator('#mb-pd > *').first()).toBeAttached();
    await settled(p, '#tp-phone');
    return p.locator('#mb-pd');
  };
  test.beforeEach(async ({ page: p }) => { await p.setViewportSize({ width: 390, height: 844 }); });

  test('every kind of day and everything planned draws, in a row and in the sheet, with no errors', async ({ page: p }) => {
    const errs = [];
    p.on('pageerror', (e) => errs.push(String(e)));
    for (const as of ['', 'sheet']) for (const day of ['', 'nsw', 'watch', 'away', 'ko', 'kogo', 'mixed', 'clash', 'away-marked']) {
      const pd = await draw(p, [as && `as=${as}`, day && `day=${day}`, 'plan=half', 'arrive=1'].filter(Boolean).join('&'));
      await expect(pd.locator(as ? '.pd-day' : '.rb-row')).toHaveCount(1);
    }
    for (const plan of ['full', 'two', 'place', 'night']) await expect((await draw(p, `plan=${plan}`)).locator('.rb-row')).toHaveCount(1);
    expect(errs).toEqual([]);
  });

  test('the row is the List view\'s compact row: it opens with the day and its things open, and each opens and closes again', async ({ page: p }) => {
    const pd = await draw(p, 'day=nsw&plan=half');
    const head = pd.locator('.rb-c-h');
    await expect(head).toHaveAttribute('aria-expanded', 'true');
    await expect(pd.locator('.rb-c-date')).toHaveText('Sat 2 Oct');
    await expect(pd.locator('.rb-c-m')).toContainText('England v Tonga · 7:45pm');
    const idea = pd.locator('.rb-ci-h', { hasText: 'Bondi to Coogee coastal walk' });
    await expect(idea).toHaveAttribute('aria-expanded', 'true');
    await idea.click();
    await expect(pd.locator('.rb-ci-h', { hasText: 'Bondi to Coogee coastal walk' })).toHaveAttribute('aria-expanded', 'false');
    await expect(pd.locator('.rb-ci-h', { hasText: 'Bondi to Coogee coastal walk' })).toBeFocused();
    await pd.locator('.rb-c-h').click();
    await expect(pd.locator('.rb-c-h')).toHaveAttribute('aria-expanded', 'false');
    await expect(pd.locator('.rb-c-body')).toBeHidden();
    await expect(pd.locator('.rb-c-h')).toBeFocused();
    await pd.locator('.rb-c-h').click();
    await expect(pd.locator('.rb-c-body')).toBeVisible();
  });

  // 15 Dec 2026, asked for: the bed's row in step with Phase 2's List view, a two-day idea's days merged into one row
  test('a two-day idea\'s days are one row, as in the List view; the row can start closed, as the List view opens', async ({ page: p }) => {
    const pd = await draw(p, 'plan=two&shut=1');
    await expect(pd.locator('.rb-row')).toHaveCount(1);
    await expect(pd.locator('.rb-c-date')).toHaveText('Sat 2 to Sun 3 Oct');
    await expect(pd.locator('.rb-c-mk')).toHaveCount(2);
    await expect(pd.locator('.rb-c-n')).toHaveText('1 thing planned');
    await expect(pd.locator('.rb-c-h')).toHaveAttribute('aria-expanded', 'false');
    await expect(pd.locator('.rb-c-body')).toBeHidden();
    await pd.locator('.rb-c-h').click();
    await expect(pd.locator('.rb-c-long .v1-bd-l')).toHaveText('Both days');
    await expect(pd.locator('.rb-ci-h')).toHaveCount(1);
    await expect(pd.locator('.rb-c-dh')).toHaveText(['Sat 2 Oct', 'Sun 3 Oct']);
    await pd.locator('.rb-ci-h').click();
    await expect(pd.locator('.rb-ci-d .v1-bd-tt')).toHaveText('Sat 2 to Sun 3 Oct · 1.5 hr to 2.5 hr away from Sydney CBD · From $20');
    await expect(pd.locator('.rb-ci-p')).toContainText('Three Sisters');
  });

  test('a Watch day reads as Phase 2 draws it: no eyebrow, no part names, the fan zone under the match', async ({ page: p }) => {
    const pd = await draw(p, 'day=watch&arrive=1');
    await expect(pd.locator('.rb-r-k')).toHaveCount(0);    // the clean-up (11 Dec 2026): the sheet's title says the kind of day
    const part = pd.locator('.v1-bd-b.is-match');
    await expect(part.locator('.rb-ci--m .rb-ci-n')).toHaveText('England v Tonga');   // the compact row (13 Dec 2026)
    await expect(part.locator('.v1-fo .tp-add')).toHaveAttribute('aria-pressed', 'false');
    await expect(pd.locator('.v1-bd-l')).toHaveCount(0);   // the parts are not named since 17 Dec 2026 (day fullness)
    await expect(pd.locator('.rb-c-mk .v1-gl')).toHaveCount(1);
    const added = await draw(p, 'day=watch&fan=1');
    await expect(added.locator('.v1-fo .tp-add')).toHaveAttribute('aria-pressed', 'true');
    await expect(added.locator('.v1-bd-b.is-match .rb-ci-n')).toHaveText('England v Tonga');   // said once, not again as Watching…
  });

  test('each switch shows its state: a clash chosen, Show more ideas, Move opens a calendar, Staying longer, the row picked, long names', async ({ page: p }) => {
    await expect((await draw(p, 'day=clash')).locator('[data-cl-done]')).toHaveCount(0);
    await expect((await draw(p, 'day=clash&pick=1')).locator('[data-cl-pick][aria-pressed="true"]')).toHaveCount(1);
    await expect((await draw(p, 'ideas=1')).locator('.v1-bd-fl .v1-ir')).toHaveCount(2);
    await expect((await draw(p, 'plan=half')).locator('.rb-act[data-open="move:i:x"]')).toHaveAttribute('aria-haspopup', 'dialog');   // Change day, in view on the card (14 Dec 2026), opens the page's calendar
    const last = await draw(p, 'last=1');
    await expect(last.locator('[data-bd-stay-open]')).toHaveAttribute('aria-expanded', 'false');   // Stay longer, beside Heading home
    await expect(last.locator('.v1-stp')).toHaveCount(0);
    await expect((await draw(p, 'last=1&stay=1')).locator('.v1-bd-stay-n')).toHaveText('Your last day becomes Mon 4 Oct.');
    await expect((await draw(p, 'sel=1')).locator('.rb-row')).toHaveClass(/is-sel/);
    await expect((await draw(p, 'day=nsw&long=1')).locator('.rb-ci--m .rb-ci-n')).toHaveText('South Africa v New Zealand');
    // In the sheet, as in the row, the match is said once, in its part; Show more ideas is the sheet's own list instead
    const sh = await draw(p, 'as=sheet&day=nsw');
    await expect(sh.locator('.v1-bd-b.is-match .rb-nm')).toHaveCount(1);
    await expect(sh.locator('[data-bd-fill]')).toHaveCount(0);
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

  test('Plan day card: its lists and switches set the view, and setting a list back returns to the first', async ({ page: p }) => {
    await p.setViewportSize({ width: 1440, height: 900 });
    await p.goto('/wireframes/masters/#plan-day');
    const card = p.locator('#plan-day');
    await card.scrollIntoViewIfNeeded();
    const shown = () => card.locator('.col:not(.pre) .open a').first();
    await expect(shown()).toHaveAttribute('href', /bed\.html\?phone&c=plan-day$/);
    await expect(card.locator('select')).toHaveCount(3);
    await expect(card.locator('input[role=switch]')).toHaveCount(10);   // Move to… open went with the pills (11 Dec 2026); The row closed added (15 Dec 2026)
    await card.locator('select').nth(1).selectOption('watch');
    await expect(shown()).toHaveAttribute('href', /c=plan-day&day=watch$/, { timeout: 20000 });
    await expect(card.locator('.col:not(.pre) iframe').first().contentFrame().locator('.v1-fo')).toBeVisible({ timeout: 15000 });
    await card.locator('label', { hasText: 'The fan zone added' }).locator('input').click();
    await expect(shown()).toHaveAttribute('href', /c=plan-day&day=watch&fan=1$/, { timeout: 20000 });
    await card.locator('select').nth(1).selectOption('');
    await card.locator('label', { hasText: 'The fan zone added' }).locator('input').click();
    await expect(shown()).toHaveAttribute('href', /c=plan-day$/, { timeout: 20000 });
  });
});
