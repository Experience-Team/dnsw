// Shared components made masters on 2 Dec 2026 (masters/drop-goal, masters/go-beyond, masters/faqs). One set of tests, run on every
// prototype that has a copy: the prototypes and their settings come from masters/prototypes.json, so a prototype that gains a
// component gains its tests. Each prototype's own spec keeps what is about its page around the component.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { settled } from './helpers.js';
import { attendNSW } from './experimental-helpers.js';

const CFG = JSON.parse(readFileSync(new URL('../../public/wireframes/masters/prototypes.json', import.meta.url), 'utf8'));
const PHONE = { width: 390, height: 844 };
const settings = (name, key) => ({ ...CFG.prototypes[key], ...((CFG.components[name].settings || {})[key] || {}) });
const STORES = Object.keys(CFG.components['drop-goal'].in).map((k) => settings('drop-goal', k).tokens.STORE);

// Drop goal: each copy keeps its keys under its own page's prefix (Experimental's used Phase 2's until 2 Dec 2026)
for (const key of Object.keys(CFG.components['drop-goal'].in)) {
  const p = settings('drop-goal', key), T = p.tokens;
  test.describe(`Drop goal, in ${p.name}`, () => {
    test('How to play opens its card, and a goal is kept under the page\'s own prefix and no other', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(`/wireframes/${p.dir}/${p.dest}/index.html?team=Wales`);
      await expect(page).toHaveTitle(`Drop goal · ${T.NAME}`);
      await expect(page.locator('#dg-head')).toHaveText(/(tap|click) to drop/i);
      await page.evaluate(() => localStorage.clear());
      // How to play: a short card that offers the practice kick
      await page.evaluate(() => window.__dgHow.open());
      await expect(page.locator('#dg-how')).toBeVisible();
      await expect(page.locator('#dg-how-prac')).toHaveText('Try a practice kick');
      await page.keyboard.press('Escape');
      await expect(page.locator('#dg-how')).toBeHidden();
      // a drop, then a kick as it bounces
      await page.evaluate(() => { const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
      await page.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 8000 });
      const keys = await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)]);
      expect(keys).toContain(`${T.STORE}dg-last`);
      for (const other of STORES.filter((s) => s !== T.STORE)) expect(keys.filter((k) => k.startsWith(other)), `nothing under ${other}`).toEqual([]);
    });
  });
}

// The fan zones article (masters/articles, in every prototype since 2 Dec 2026): At a glance's Fan zones and fan villages card opens
// it, with the fan zone and fan village cards of each host city; it is not in the article grid
for (const key of Object.keys(CFG.components.articles.in)) {
  const p = settings('articles', key), P = p.prefix.replace(/-$/, '');
  test(`Fan zones article, in ${p.name}: opened from At a glance, with every fan zone and fan village, and kept out of the grid`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${p.page}?phone&reset`);
    await expect(page.locator('#tp-reads [data-read="fan-zones"]')).toHaveCount(0);
    const card = page.locator('#tp-home-glance .tp-fr', { hasText: 'Fan zones and fan villages' });
    // FANS not 'true' (Phase 1 reads the window.v2Fans switch, off until there is data; 3 Dec 2026, asked for): no fan zone data yet, so the card and the article are not there, and a link
    // to the article opens Home
    if (p.tokens.FANS !== 'true') {
      await expect(card).toHaveCount(0);
      expect(await page.evaluate(() => window.TP_ARTICLES.some((a) => a.slug === 'fan-zones'))).toBe(false);
      await page.goto(`/wireframes/${p.page}?phone&a=fan-zones`);
      await settled(page);
      await expect(page.locator('#tp-article')).not.toContainText(/fan zone/i);
      return;
    }
    await expect(card).toHaveCount(1);
    await card.locator('a[data-read="fan-zones"]').scrollIntoViewIfNeeded();
    await card.locator('a[data-read="fan-zones"]').click();
    await expect(page.locator('#tp-article .tp-art-h')).toHaveText('Fan zones and fan villages');
    const n = await page.evaluate((g) => (window[g + 'FanSpots'] || []).filter((s) => s.kind === 'fan_zone' || s.kind === 'fan_village').length, p.tokens.SPOTG);
    expect(n).toBeGreaterThan(0);
    await expect(page.locator(`#tp-article .${P}-art-fz-card`)).toHaveCount(n);
  });
}

// Drop goal's homepage demo hides the nation table, whichever way the page writes ?demo (2 Dec 2026: after a team change the page
// rewrote it as ?demo=, and the demo showed the table); the full game shows it where TABLE is on. Where it is off (Phase 1,
// 2 Dec 2026) the table and a goal's points are not in the game at all
for (const key of Object.keys(CFG.components['drop-goal'].in)) {
  const p = settings('drop-goal', key), TABLE = p.tokens.TABLE === 'true';
  test(`Drop goal, in ${p.name}: the nation table ${TABLE ? 'only in the full game, never in the homepage demo' : 'is not there'}`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    for (const [q, full] of [['?demo&team=Chile', false], ['?demo=&team=Chile', false], ['?team=Chile', true]]) {
      await page.goto(`/wireframes/${p.dir}/${p.dest}/index.html${q}`);
      await expect(page.locator('#dg-head')).toBeVisible();
      if (!TABLE) { await expect(page.locator('#dg-table')).toHaveCount(0); continue; }
      expect(await page.locator('#dg-table').evaluate((t) => getComputedStyle(t).display !== 'none'), q).toBe(full);
    }
    // a goal: points for the team only where there is a table
    await page.evaluate(() => { const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
    await expect(page.locator('#dg-say')).toHaveText(TABLE ? /3 points for Chile, \d+(st|nd|rd|th) on the table/ : /^Goal\. The ball landed in [^.]+\.$/, { timeout: 4000 });
    if (TABLE) await expect(page.locator('#dg-rows .is-mine')).toContainText('44');
  });
}

// Share the game (3 Dec 2026), as Invite your mates to play in the game's yellow: in every copy, top right; a link to the game in the kicker's team and a line to send with it,
// by the phone's own share options or copied. The link's preview comes from the page's og tags. Share the table is gone
for (const key of Object.keys(CFG.components['drop-goal'].in)) {
  const p = settings('drop-goal', key);
  const at = (q) => `/wireframes/${p.dir}/${p.dest}/index.html${q}`;
  const kick = (page) => page.evaluate(() => { const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
  test(`Drop goal, in ${p.name}: Share copies a link to the game, with a line that follows the goals`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(at('?team=Wales'));
    await expect(page.locator('#dg-head')).toBeVisible();
    await expect(page.getByText('Share the table')).toHaveCount(0);
    const btn = page.locator('#dg-share');
    await expect(btn).toBeVisible();
    await expect(btn).toHaveAccessibleName('Invite your mates to play');
    expect(await btn.evaluate((b) => getComputedStyle(b).backgroundColor)).toBe('rgb(239, 181, 44)');   // the game's yellow
    expect(await btn.evaluate((b) => b.getBoundingClientRect().height)).toBe(36);                        // one line on its own page
    await page.evaluate(() => { window.__clip = []; window.__ok = true; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => (window.__ok ? (window.__clip.push(t), Promise.resolve()) : Promise.reject(new Error('blocked'))) } }); });
    await btn.click();
    await expect(page.locator('#dg-share-t')).toHaveText('Link copied');
    await expect(page.locator('#dg-share-t')).toHaveText('Invite your mates to play', { timeout: 4000 });
    let got = await page.evaluate(() => window.__clip.pop());
    expect(got).toMatch(/^Can you slot a drop goal for Wales\? .+ https?:\/\/\S+\/index\.html\?invite$/);
    expect(await page.evaluate(() => window.__dg2.phase())).not.toBe('falling');   // the press did not drop the ball
    // a goal: the line names it and where it landed
    await kick(page);
    await page.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 8000 });
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => window.__dg2.phase() !== 'result', null, { timeout: 8000 });
    // back on the field after the first goal, the invite gives one small pop
    await expect.poll(() => btn.evaluate((b) => b.getAnimations().length), { timeout: 3000 }).toBe(1);
    await btn.click();
    got = await page.evaluate(() => window.__clip.pop());
    expect(got).toMatch(/^I just slotted 1 drop goal for Wales\. The last one landed on [^.]+\. Think you can beat that\?/);
    // copying blocked: the line and link show under the button, selected
    await page.evaluate(() => { window.__ok = false; });
    await btn.click();
    await expect(page.locator('#dg-share-t')).toHaveText('Copy it below');
    await expect(page.locator('#dg-share-line')).toContainText('index.html?invite');
    expect(await page.evaluate(() => getSelection().toString())).toContain('?invite');
  });
  test(`Drop goal, in ${p.name}: on a phone Share opens the phone's share options; the demo has no Share`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.addInitScript(() => {
      const mm = window.matchMedia.bind(window);
      window.matchMedia = (q) => (q === '(pointer: coarse)' ? { matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} } : mm(q));
      navigator.share = (d) => { window.__shared = d; return Promise.resolve(); };
    });
    await page.goto(at('?team=Japan'));
    await page.locator('#dg-share').click();
    const d = await page.evaluate(() => window.__shared);
    expect(d.url).toMatch(/\/index\.html\?invite$/);   // no team: the friend picks their own
    expect(d.text).toContain('Japan');
    expect(d.title).toBe('Drop goal: can you slot it?');
    await page.goto(at('?demo&team=Japan'));
    await expect(page.locator('#dg-head')).toBeVisible();
    await expect(page.locator('#dg-share')).toHaveCount(0);
  });
  test(`Drop goal, in ${p.name}: a shared link opens the page's game, which asks for a team, then gives the practice kick`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(at('?invite'));
    await page.waitForURL(/prototype-pick-your-team\.html\?phase=[^&]+&view=kick$/);
    const shell = page.url();
    const ph = { 'Phase 1': '1', 'Phase 2': '2' }[p.name];   // the viewer's tab, ?phase=2 since 4 Dec 2026
    expect(shell).toContain(`?phase=${ph}&`);
    const frame = () => page.frames().find((f) => f.url().includes(p.page));
    await expect.poll(() => !!frame()).toBe(true);
    const card = frame().locator('[data-step="team"] button').filter({ hasText: 'Japan' }).filter({ visible: true }).first();
    await expect(card).toBeVisible({ timeout: 8000 });
    await card.click();
    const game = () => page.frames().find((f) => f.url().includes(`/${p.dir}/${p.dest}/index.html?team=Japan`));
    await expect.poll(() => !!game(), { timeout: 8000 }).toBe(true);
    await expect.poll(() => game().evaluate(() => window.__dg2 && window.__dg2.practice()), { timeout: 8000 }).toBe('drop');
  });
  test(`Drop goal, in ${p.name}: a shared link shows a preview, its picture on the public site and in the assets`, async ({ page, request }) => {
    await page.goto(at(''));
    const og = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('meta[property^="og:"], meta[name="twitter:card"]')].map((m) => [m.getAttribute('property') || m.getAttribute('name'), m.content])));
    expect(og['og:title']).toBeTruthy(); expect(og['og:description']).toBeTruthy();
    expect(og['twitter:card']).toBe('summary_large_image');
    expect(og['og:image']).toMatch(/^https:\/\/dnsw-phi\.vercel\.app\/wireframes\/assets\/images\/[\w-]+\.png$/);
    const local = og['og:image'].replace('https://dnsw-phi.vercel.app', '');
    expect((await request.get(local)).status()).toBe(200);
  });
}

// The practice kick's frame (3 Dec 2026; Experimental first, then all three): a banner, a dashed border, Step 1 of 2 and
// Step 2 of 2, a finger on where to press, and a dim pitch whose floodlights come on with Now for real. The caption
// clears once the practice kick is taken (it said Still waiting under Kicked)
for (const key of Object.keys(CFG.components['drop-goal'].in)) {
  const p = settings('drop-goal', key);
  const press = (page) => page.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })));
  test(`Drop goal, in ${p.name}: the practice kick in its frame, lights off then on, and its caption clears once kicked`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${p.dir}/${p.dest}/index.html?team=Wales`);
    await expect(page.locator('#dg-head')).toBeVisible();
    await page.evaluate(() => window.__dgPractice.start());
    const head = page.locator('#dg-head'), guide = page.locator('#dg-tap'), flood = page.locator('.dg-flood').first();
    await expect(page.locator('.dg-prac-h')).toHaveText('Practice kick');
    await expect(page.locator('.dg-prac-p')).toHaveText('Doesn\u2019t count. The ball waits for you.');
    await expect(page.locator('#dg-skip')).toBeVisible();
    await expect(head).toHaveText('Step 1 of 2: tap to drop');
    await expect(guide).toBeVisible();
    await expect(page.locator('#dg-tap-l')).toHaveText('Tap 1');
    await expect(page.locator('#dg-tap-f')).toBeVisible();                     // a finger on a touch-sized screen
    await expect(flood).toHaveCSS('opacity', '0');                             // no floodlights for the practice
    expect(await page.locator('#dg').evaluate((d) => getComputedStyle(d, '::after').opacity)).toBe('1');   // the dashed border
    await press(page);
    await expect(guide).toBeHidden();                                          // gone while the ball falls
    await page.waitForFunction(() => window.__dg2.practice() === 'wait', null, { timeout: 8000 });
    await expect(head).toHaveText('Step 2 of 2: tap to kick');
    await expect(guide).toBeVisible();
    await expect(page.locator('#dg-tap-l')).toHaveText('Tap 2');
    await press(page);
    await expect(head).toHaveText('Kicked');
    await expect(page.locator('#dg-hint')).toHaveClass(/is-off/);              // no Still waiting under Kicked
    await expect(guide).toBeHidden();
    // Now for real: the lights come on
    await page.waitForFunction(() => window.__dg2.phase() === 'ready', null, { timeout: 8000 });
    await expect(page.locator('#dg-now')).toBeVisible();
    await expect(flood).toHaveCSS('opacity', '1');
    await expect(page.locator('#dg')).toHaveCSS('background-color', 'rgb(95, 156, 80)');
  });
  test(`Drop goal, in ${p.name}: the practice finger is still with reduced motion, a pointer with a mouse, and Skip goes to the lit pitch`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${p.dir}/${p.dest}/index.html?team=Wales`);
    await page.evaluate(() => window.__dgPractice.start());
    await expect(page.locator('#dg-tap')).toBeVisible();
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect.target.closest && a.effect.target.closest('#dg-tap')).length)).toBe(0);
    await page.locator('#dg-skip').click();
    await expect(page.locator('#dg-tap')).toBeHidden();
    await expect(page.locator('.dg-flood').first()).toHaveCSS('opacity', '1');
    // a mouse on a wide screen: the pointer, not the finger, and Click
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`/wireframes/${p.dir}/${p.dest}/index.html?team=Wales`);
    await page.evaluate(() => window.__dgPractice.start());
    await expect(page.locator('#dg-head')).toHaveText('Step 1 of 2: click to drop');
    await expect(page.locator('.dg-tap-cur')).toBeVisible();
    await expect(page.locator('#dg-tap-f')).toBeHidden();
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect.target.closest && a.effect.target.closest('#dg-tap')).length)).toBe(3);
  });
}

// Drop goal's result on a phone (3 Dec 2026): Kick again is a white pill where the page's Back sits, top left, and it takes
// the person back to the field
for (const key of Object.keys(CFG.components['drop-goal'].in)) {
  const p = settings('drop-goal', key);
  test(`Drop goal, in ${p.name}: on a phone the result card's Kick again is a pill top left that goes back to the field`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${p.dir}/${p.dest}/index.html?team=Wales`);
    await expect(page.locator('#dg-head')).toBeVisible();
    await page.evaluate(() => { const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
    await page.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 8000 });
    await page.waitForFunction(() => document.documentElement.classList.contains('is-result'), null, { timeout: 4000 });
    const k = page.locator('#dg-r-again');
    await expect(k).toHaveText('Kick again');
    const g = await k.evaluate((b) => { const r = b.getBoundingClientRect(), c = getComputedStyle(b); return { x: r.left, y: r.top, h: r.height, bg: c.backgroundColor, arrow: getComputedStyle(b.querySelector('.dg-again-arrow')).display, ball: getComputedStyle(b.querySelector('.dg-again-ball')).display }; });
    expect(g).toEqual({ x: 16, y: 16, h: 36, bg: 'rgb(255, 255, 255)', arrow: 'block', ball: 'none' });
    // it stays put as the card scrolls under it
    await page.locator('#dg-result').evaluate((r) => { r.scrollTop = 300; });
    expect(await k.evaluate((b) => b.getBoundingClientRect().top)).toBe(16);
    await k.click();
    await expect(page.locator('#dg-result')).toBeHidden();
    await page.waitForFunction(() => window.__dg2.phase() !== 'result');
  });
}

// Buttons read --radius-btn: pills against the square cards in Phase 1 (3 Dec 2026), square as the hi-fi Figma in Phase 2
// (14 Dec 2026). The map's chips and toggles (master) and the page's own buttons follow it; the cards stay square
for (const key of Object.keys(CFG.components['where-the-matches'].in)) {
  const p = settings('where-the-matches', key), P = p.prefix;
  test(`Buttons follow --radius-btn, in ${p.name}: the map's chips and toggles and the page's buttons, square cards`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${p.page}?phone&reset`);
    // With no team the split filters (3 Dec 2026) have no chips: the city buttons are the pills there, on the full screen map
    // only (14 Dec 2026), so it is opened to read them
    const chipSel = `.${P}wm-jb`;
    await page.locator(`.${P}wm-full`).scrollIntoViewIfNeeded();
    await page.locator(`.${P}wm-full`).click();
    await expect(page.locator(chipSel).first()).toBeVisible();
    const r = await page.evaluate(([P, chipSel]) => {
      const rad = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e).borderTopLeftRadius : null; };
      return { chip: rad(chipSel), toggle: rad(`.${P}wm-swb`), full: rad(`.${P}wm-full`), cta: rad('.tp-home-cta'), card: rad(`.${P}wm-m`) };
    }, [P, chipSel]);
    const btn = '0px';   // square in both phases (Figma, 14 Dec 2026; Phase 1 caught up 15 Dec 2026)
    // Phase 2 has no row of match cards (WMLIST, 18 Dec 2026), so no card to read there
    const list = p.tokens?.WMLIST !== 'false';
    expect(r).toEqual({ chip: btn, toggle: btn, full: btn, cta: btn, card: list ? '0px' : null });
  });
}

// Go beyond the match: a row of cards that runs to the screen's edges, the first lined up with the heading
for (const key of Object.keys(CFG.components['go-beyond'].in)) {
  const p = settings('go-beyond', key), B = p.tokens.B;
  test(`Go beyond the match, in ${p.name}: seven cards in a row to the screen's edges, each linking out`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${p.page}?phone&reset`);
    const row = page.locator(`#${B}-regions`);
    await expect(row.locator('li')).toHaveCount(7);
    await expect(row).toHaveAttribute('aria-label', 'Regions and road trips');
    await page.locator(`#${B}-beyond`).scrollIntoViewIfNeeded();
    const g = await page.evaluate((B) => {
      const ph = document.getElementById('tp-phone').getBoundingClientRect(), ul = document.getElementById(`${B}-regions`), r = ul.getBoundingClientRect();
      const first = ul.querySelector('li').getBoundingClientRect(), title = document.querySelector(`#${B}-beyond .tp-sec-title`).getBoundingClientRect();
      return { left: Math.round(r.left - ph.left), right: Math.round(ph.right - r.right), lined: Math.round(first.left - title.left), scrolls: ul.scrollWidth > ul.clientWidth, h: ul.querySelector(`li .${B}-region-t`).tagName.toLowerCase() };
    }, B);
    expect(g).toEqual({ left: 0, right: 0, lined: 0, scrolls: true, h: p.tokens.H2 });
    const links = row.locator('a');
    await expect(links).toHaveCount(7);
    for (const a of await links.all()) await expect(a).toHaveAttribute('target', '_blank');
    // how far each place is (a gap field), except the road trips card
    await expect(row.locator(`.${B}-region-g`)).toHaveCount(6);
    // a picture at the top of every card, the card's full width: no line round it since 3 Dec 2026, so the photo carries the card
    const pics = await row.locator(`.${B}-region-img`).evaluateAll((els) => els.map((e) => { const c = e.closest('li').getBoundingClientRect(), r = e.getBoundingClientRect(); return { top: Math.round(r.top - c.top), w: Math.round(c.width - r.width), painted: getComputedStyle(e).backgroundImage !== 'none' }; }));
    expect(pics).toEqual(Array(7).fill({ top: 0, w: 0, painted: true }));
    expect(await row.locator('li').first().evaluate((e) => getComputedStyle(e).borderTopWidth)).toBe('0px');
    // Add on each card only where the prototype's plan keeps places (the token ADD: Phase 1)
    await expect(row.locator('li [data-v2-add]')).toHaveCount(p.tokens.ADD ? 7 : 0);
  });
}

// The FAQs: six questions, each opening and closing on its own
for (const key of Object.keys(CFG.components.faqs.in)) {
  const p = settings('faqs', key);
  // FANS not 'true' (Phase 1's window.v2Fans switch is off; 3 Dec 2026): the fan festivals question is left out until there is fan zone data
  const fans = p.tokens.FANS === 'true';
  test(`The FAQs, in ${p.name}: ${fans ? 'six' : 'five'} questions, each opens and closes on its own`, async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${p.page}?phone&reset`);
    const qs = page.locator('#tp-faq .tp-faq-q');
    await expect(qs).toHaveCount(fans ? 6 : 5);
    await expect(page.locator('#tp-faq')).toContainText(fans ? /fan festivals/ : /^((?!fan festival).)*$/s);
    await expect(qs.first()).toHaveText('How can I buy Rugby World Cup 2027 tickets?');
    await qs.first().scrollIntoViewIfNeeded();
    await qs.first().click();
    await expect(qs.first()).toHaveAttribute('aria-expanded', 'true');
    await expect(qs.nth(1)).toHaveAttribute('aria-expanded', 'false');
    const link = page.locator('#tp-faq-a0 a.tp-faq-link').first();
    await expect(link).toHaveAttribute('target', '_blank');
    await qs.first().click();
    await expect(qs.first()).toHaveAttribute('aria-expanded', 'false');
  });
}

// An idea's details sheet (masters/idea-sheet, 2 Dec 2026, from Phase 2's): the same bar and contents in every prototype, the kind
// and fit lines only where the prototype has days and a plan to work them out from (settings KIND and FIT; off in Phase 1)
for (const key of Object.keys(CFG.components['idea-sheet'].in)) {
  const p = settings('idea-sheet', key), T = p.tokens, P = p.prefix.replace(/-$/, '');
  test.describe(`Idea sheet, in ${p.name}`, () => {
    test('an idea opens with the picture, Add on the right, the name, Practical details, the description and the links out', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(`/wireframes/${p.page}?phone&reset`);
      await page.waitForFunction((g) => !!window[g + 'IdeaSheet'], p.global);
      // Phase 1 opens it from an idea pin on the map; Phase 2 and Experimental from their plan
      if (key === 'phase1') await page.evaluate(() => window.v2MatchesSheet.open('idea:syd-manly-ferry'));
      else await page.evaluate(() => { const i = window.cnFreeIdeas[0], b = document.createElement('button'); b.dataset.open = 'idea:i:' + i.id + '@2'; document.getElementById('tp-phone').appendChild(b); b.click(); });
      const sheet = page.locator('.tp-pm-idea');
      await expect(sheet).toBeVisible();
      await expect(page.locator(`.${P}-is-bar .${P}-is-kind`)).not.toBeEmpty();
      await expect(page.locator(`.${P}-is-bar .${P}-is-x`)).toHaveAccessibleName('Close');
      await expect(sheet.locator(`.${P}-is-img`)).toBeVisible();
      await expect(sheet.locator('.cn-pp-title')).not.toBeEmpty();
      await expect(sheet.locator('.cn-pp-h')).toHaveText('Practical details');
      await expect(sheet.locator('.tp-pm-out .tp-link')).toHaveText([/^See more on (sydney|visitnsw)\.com/, /^Get directions/]);
      // Get directions by coordinates where the prototype has maps-links (3 Dec 2026)
      const dir = await sheet.locator('.tp-pm-out .tp-link').last().getAttribute('href');
      if (key in CFG.components['maps-links'].in) expect(dir).toMatch(/^https:\/\/www\.google\.com\/maps\/dir\/\?api=1(&origin=-?\d+(\.\d+)?,-?\d+(\.\d+)?)?&destination=-?\d+(\.\d+)?,-?\d+(\.\d+)?$/);
      else expect(dir).toMatch(/&destination=[^&]*NSW%2C%20Australia$/);
      // Add on the right, under the picture
      const g = await sheet.evaluate((s, P) => { const a = s.querySelector(`.${P}-is-row`).lastElementChild.getBoundingClientRect(), i = s.querySelector(`.${P}-is-img`).getBoundingClientRect(); return { right: Math.round(i.right - a.right), below: Math.round(a.top - i.bottom) }; }, P);
      expect(g.right).toBe(0);
      expect(g.below).toBeGreaterThanOrEqual(0);
      await expect(sheet.locator('.tp-pm-type')).toHaveCount(T.KIND === 'true' ? 1 : 0);
      await expect(sheet.locator('.tp-pm-why')).toHaveCount(T.FIT === 'true' ? 1 : 0);
      // Opened from outside a day, Phase 2's idea goes to the pile, so its line says how long it takes (17 Dec 2026); on a day, which day it fits
      if (T.FIT === 'true') await expect(sheet.locator('.tp-pm-why')).toHaveText(/^(Fits |Half day|Full day|Quick|Two days)/);
      // STACK (Phase 1, 3 Dec 2026): the name sits in the row, level with Add, and Getting there sits above its text; ISFOOT is the
      // room under the sheet's last line
      const L = await sheet.evaluate((s, P) => {
        const row = s.querySelector(`.${P}-is-row`), t = row.querySelector('.cn-pp-title'), a = row.lastElementChild.getBoundingClientRect();
        const dt = s.querySelector('.cn-pp-facts dt').getBoundingClientRect(), dd = s.querySelector('.cn-pp-facts dd').getBoundingClientRect();
        const r = t && t.getBoundingClientRect();
        return { inRow: !!t, mid: r ? Math.abs((r.top + r.bottom) / 2 - (a.top + a.bottom) / 2) : null, above: dd.top >= dt.bottom - 1, foot: getComputedStyle(s).paddingBottom };
      }, P);
      expect(L.inRow).toBe(T.STACK === 'true' && T.KIND !== 'true');
      if (L.inRow) expect(L.mid).toBeLessThanOrEqual(12);
      expect(L.above).toBe(T.STACK === 'true');
      expect(L.foot).toBe(T.ISFOOT);
    });
  });
}

// The article grid (masters/articles, 2 Dec 2026): the same articles in every prototype, each tile with its title and sell; an article
// with no picture yet is text only (never a stand-in picture). Since 8 Dec 2026 every article has its dummy prose, so each tile shows
// its read time and the article opens with its body
for (const key of Object.keys(CFG.components.articles.in)) {
  const p = settings('articles', key);
  test.describe(`Article grid, in ${p.name}`, () => {
    test('the articles show with their sells and read times, text only where no picture is supplied, and each opens with its body', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(`/wireframes/${p.page}?phone&reset`);
      const want = await page.evaluate(() => window.TP_ARTICLES.filter((a) => a.grid !== false).map((a) => [a.title, a.dek, !!a.img]));
      expect(want.length).toBe(9);   // Phase 1 put Best Newcastle pubs to watch the match back on 4 Dec 2026
      const tiles = page.locator('#tp-reads > .tp-read');
      await expect(tiles).toHaveCount(want.length);
      // Each page sets its own order: Experimental's Home puts Roy and HG under the day trips (3 Dec 2026), so find each by its title
      const shown = await tiles.locator('.tp-read-t').allTextContents();
      expect([...shown].sort()).toEqual(want.map((w) => w[0]).sort());
      // every sell is the official copy in full, in every prototype (4 Dec 2026)
      const sells = (await tiles.locator('.tp-read-s').allTextContents()).join(' ');
      expect(sells).toContain('the sports pub with the best view and a far-from-the-crowds beach');
      expect(sells).toContain('sleepy beaches and charming coastal villages');
      if (key === 'experimental') expect(shown.indexOf('10 questions with Roy and HG')).toBe(shown.indexOf('4 carless day trips within hours of your next match') + 1);
      for (const [title, dek, img] of want) {
        const i = shown.indexOf(title);
        await expect(tiles.nth(i).locator('.tp-read-t')).toHaveText(title);
        await expect(tiles.nth(i).locator('.tp-read-s')).toHaveText(dek);
        // a tile with no picture is text only, with a rule above it (4 Dec 2026), never an empty frame
        await expect(tiles.nth(i).locator('.tp-read-img--none')).toHaveCount(0);
        await expect(tiles.nth(i).locator('.tp-read-img')).toHaveCount(img ? 1 : 0);
        await expect(tiles.nth(i)).toHaveClass(img ? /^tp-read$/ : /tp-read--text/);
        await expect(tiles.nth(i).locator('.tp-read-m')).toHaveText(/^\d+ min read$/);   // every article has its body (8 Dec 2026)
      }
      // a text-only tile has a rule above it and room under the rule: 1px and 12px in Phase 1; in Phase 2 (Figma's editorial
      // cards, 14 Dec 2026) every tile has the cards' 2px rule and 20px padding, text only or not
      const rule = ['2px', 'solid', '20px'];   // both phases since the Phase 1 hi-fi catch-up (15 Dec 2026)
      for (const st of await page.locator('#tp-reads .tp-read--text').evaluateAll((els) => els.map((e) => [getComputedStyle(e).borderTopWidth, getComputedStyle(e).borderTopStyle, getComputedStyle(e).paddingTop]))) expect(st).toEqual(rule);
      await tiles.first().locator('.tp-read-a').click();
      await expect(page.locator('#tp-article .tp-art-h')).toHaveText(shown[0]);
      await expect(page.locator('#tp-article .tp-art-tbc')).toHaveCount(0);
      await expect(page.locator('#tp-article .tp-art-body p').first()).toBeVisible();
      await expect(page.locator('#tp-article .tp-art-aeo')).toHaveCount(1);
    });

    // Mentioned in this article (Places in this article from 8 Dec 2026, asked for): every article in the grid lists every place it names, each with Add, which puts
    // it in the prototype's own plan; Add again takes it out. Nothing on the page can be dragged sideways
    test('each article lists its places, and Add puts a place in the plan and takes it out again', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(`/wireframes/${p.page}?phone&reset`);
      const arts = await page.evaluate(() => window.TP_ARTICLES.filter((a) => a.grid !== false).map((a) => [a.slug, a.places.map((x) => x.name)]));
      const inPlan = () => page.evaluate((g) => window[g].state.added.filter((x) => x.kind !== 'match').map((x) => x.title), p.picker);
      for (const [slug, names] of arts) {
        expect(names.length, `${slug} has places`).toBeGreaterThan(0);
        await page.goto(`/wireframes/${p.page}?phone&a=${slug}`);
        const rows = page.locator('#tp-article .tp-art-pl-row');
        await expect(rows).toHaveCount(names.length);
        await expect(rows.locator('.tp-art-pl-name')).toHaveText(names);
        expect(await page.evaluate(() => { const b = document.querySelector('#tp-phone .cn-body') || document.scrollingElement; return b.scrollWidth - b.clientWidth; })).toBe(0);
      }
      // Add, from the first article, with real clicks; the first place goes in, then out again
      await page.goto(`/wireframes/${p.page}?phone&reset&a=${arts[0][0]}`);
      const add = page.locator('#tp-article .tp-art-pl-row').first().locator('.tp-art-pl-add button');
      await add.scrollIntoViewIfNeeded();
      await expect(add).toHaveAttribute('aria-pressed', 'false');
      await add.click();
      await expect(add).toHaveAttribute('aria-pressed', 'true');
      // Phase 2 (17 Dec 2026, Mopo): a place from an article goes into the pile to sort, not straight onto a day
      if (key === 'experimental') { await expect(add).toContainText('On your shortlist'); expect(await inPlan()).toEqual([]); }
      else { await expect(add).toContainText('Added'); expect(await inPlan()).toEqual([arts[0][1][0]]); }
      await settled(page);
      await add.click();
      await expect(add).toHaveAttribute('aria-pressed', 'false');
      expect(await inPlan()).toEqual([]);
      // Mentioned in this article (18 Dec 2026): a place's name opens its details over the article, with the same Add, which the row
      // follows; Escape closes it and focus goes back to the name
      const name = page.locator('#tp-article .tp-art-pl-name').first();
      await name.click(); await settled(page);
      const sheet = page.locator('[role="dialog"]:visible');
      await expect(sheet.locator('.cn-pp-title')).toHaveText(arts[0][1][0]);
      await sheet.locator('button[aria-pressed="false"]').click();
      await expect(add).toHaveAttribute('aria-pressed', 'true');
      await page.keyboard.press('Escape'); await settled(page);
      await expect(name).toBeFocused();
    });
  });
}

// Section links (masters/section-links, 3 Dec 2026; Phase 1 first): hidden at the top of the page, they come down with the scroll,
// mark the section being read and keep its link in view, and a link takes the page to its section, under the bar
for (const key of Object.keys(CFG.components['section-links'].in)) {
  const p = settings('section-links', key), P = p.prefix;
  test.describe(`Section links, in ${p.name}`, () => {
    test('appear on scroll, follow the page, and a link goes to its section', async ({ page }) => {
      await page.setViewportSize(PHONE);
      await page.goto(`/wireframes/${p.page}?phone`);
      const nav = page.locator(`#${P}sl`), body = page.locator('#tp-phone .cn-body');
      await settled(page);
      await expect(nav).toBeHidden();                                              // not there at the top of the page
      const labels = await nav.locator('a').evaluateAll((as) => as.map((a) => a.textContent));
      expect(labels.length).toBeGreaterThan(3);
      // a person's scroll down into the page: the bar comes down, and the first section's link is marked
      await page.mouse.move(200, 400);
      for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(50); }
      await settled(page);
      await expect(nav).toBeVisible();
      expect((await nav.boundingBox()).y).toBe(0);
      // further down, a later section's link is marked, and the row has scrolled to keep it in view
      await body.evaluate((b) => b.scrollTo(0, b.scrollHeight * 0.75));
      await settled(page);
      const on = nav.locator('a[aria-current="location"]');
      await expect(on).toHaveCount(1);
      expect(labels.indexOf(await on.textContent())).toBeGreaterThan(2);
      const box = await on.boundingBox();
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(PHONE.width);
      // nothing scrolls the page sideways
      expect(await body.evaluate((b) => b.scrollWidth - b.clientWidth)).toBeLessThanOrEqual(0);
      // a link: the page goes to its section, which shows under the bar, and the link is marked
      const second = nav.locator('a').nth(1), id = (await second.getAttribute('href')).slice(1);
      await second.click();
      await settled(page);
      await expect(second).toHaveAttribute('aria-current', 'location');
      const top = await page.locator(`#${id}`).evaluate((s) => s.getBoundingClientRect().top);
      const navBottom = (await nav.boundingBox()).height;
      expect(top).toBeGreaterThanOrEqual(navBottom);
      expect(top).toBeLessThan(navBottom + 48);
      // back to the top: the bar goes again
      await body.evaluate((b) => b.scrollTo(0, 0));
      await settled(page);
      await expect(nav).toBeHidden();
    });
  });
}

// Share and export options (masters/share-options, 3 Dec 2026, from Phase 2's): the same groups and rows in every prototype, with
// Share (the phone's own share options) on phones only; Copy link ticks its row and says so in the sheet's toast; Copy plan,
// opens under its row with the calendar and map links under the lines of the full plan (9 Dec 2026), and the same row closes it. Each page opens the options in
// its own sheet: Phase 1 from Take your plan with you, Phase 2 and Experimental from the open plan
async function openShare(page, key, size) {
  if (key === 'phase1') {
    await page.setViewportSize(PHONE);
    await page.goto('/wireframes/prototype-pick-your-team-v2-frame.html?phone&reset');
    await page.setViewportSize(size);
    await page.locator('#tp-reads button:has-text("Add")').first().click();
    const btn = page.locator('#v2-p1-share-btn');
    await btn.scrollIntoViewIfNeeded(); await btn.click();
  } else {
    await page.setViewportSize(PHONE);
    await page.goto(`/wireframes/${CFG.prototypes[key].page}?phone&reset`);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.locator('button.tp-cal-d[aria-label^="Wed 13 Oct"]:visible').click();
    await page.locator('button.tp-cal-d[aria-label^="Wed 20 Oct"]:visible').click();
    await page.getByRole('button', { name: /^Next/ }).last().click();
    if (await page.locator('#tp-fc-ms:not([hidden])').count()) {   // Phase 2's Your matches (9 Dec 2026): nothing starts picked (19 Dec 2026), so pick the NSW ones
      await attendNSW(page);
      await page.getByRole('button', { name: /Next: your stay/ }).click();
    }
    await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await page.setViewportSize(size);
    await settled(page);
    const t = page.locator('#tp-tl-toggle');
    if (await t.isVisible()) { await t.click(); await settled(page); }
    await page.locator('#tp-tl-share').click();
  }
  await settled(page);
}
for (const key of Object.keys(CFG.components['share-options'].in)) {
  const p = settings('share-options', key), P = p.prefix + 'ss-';
  test.describe(`Share and export options, in ${p.name}`, () => {
    test('the same rows, in one list; Share only on a phone, Download table only on desktop', async ({ page }) => {
      for (const [size, phone] of [[PHONE, true], [{ width: 1440, height: 900 }, false]]) {
        await openShare(page, key, size);
        const opts = page.locator(`.${P}opts`);
        await expect(opts.locator('.cn-sub')).toHaveCount(0);   // one list, no group headings (14 Dec 2026, round 2 testing)
        const names = await opts.locator(`.${P}row:visible .${P}row-name`).allTextContents();
        expect(names).toEqual([
          ...(phone ? ['Share'] : []),
          'Copy link',
          ...(key === 'experimental' ? ['Copy for group chat'] : []),
          'Email', 'Copy plan',
          ...(phone ? [] : ['Download table']),
          'Copy for a spreadsheet',
        ]);
      }
    });
    test('Copy link ticks its row and says so in the toast; a row opens under itself, one at a time, and closes when tapped again; Email sends and says so', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      await openShare(page, key, PHONE);
      await page.locator(`#${P}link`).click();
      await expect(page.locator(`#${P}toast`)).toHaveText('Link copied. It opens this plan as it is now.');
      await expect(page.locator(`#${P}link`)).toHaveClass(/is-copied/);
      expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/[?&](plan|p)=/);   // Phase 2's is a short sample link, ?p= (10 Dec 2026)
      const copy = page.locator(`#${P}copy`), text = page.locator(`#${P}peek-text`);
      await copy.click();
      await expect(copy).toHaveAttribute('aria-expanded', 'true');
      await expect(text).toBeVisible();
      await expect(page.locator(`#${P}fmt [aria-pressed="true"]`)).toHaveCount(1);
      await copy.click();
      await expect(copy).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator(`#${P}peek`)).toBeHidden();
      // Email: a bad address is caught; once sent, the note at the top says so and Send again takes focus
      const note = page.locator(`#${P}note`);
      await expect(note).toBeHidden();
      await page.locator(`#${P}mailrow`).click();
      await expect(page.locator(`#${P}email`)).toBeFocused();
      await page.keyboard.type('not an address');
      await page.locator(`#${P}send`).click();
      await expect(page.locator(`#${P}email-error`)).toBeVisible();
      await page.locator(`#${P}email`).fill('sam@example.com');
      await page.keyboard.press('Enter');
      await expect(page.locator(`#${P}sent-text`)).toHaveText('Sent to sam@example.com');
      await expect(page.locator(`#${P}again`)).toBeFocused();
      await expect(note).toBeVisible();
      await expect(note).toHaveText('Sent to sam@example.com as a PDF. Check your inbox. It is still saved on this device too.');
    });
    // The clipboard is held here, so the moment before the browser answers can be looked at (24 Dec 2026)
    test('Copy plan says Copied only once the browser has copied; when copying is blocked it never does, and the text shows selected', async ({ page }) => {
      await openShare(page, key, PHONE);
      await page.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => new Promise((ok, no) => { window.__clip = { t, ok, no: () => no(new Error('blocked')) }; }) } }); });
      const row = page.locator(`#${P}copy`), btn = page.locator(`#${P}peek-copy`), toast = page.locator(`#${P}toast`), fb = page.locator(`#${P}fallback`), fbText = page.locator(`#${P}fallback-text`);
      await row.click();
      // copied: nothing is claimed while it waits
      await btn.click();
      await expect(btn).toHaveText('Copy');
      await expect(row).not.toHaveClass(/is-copied/);
      await expect(toast).toBeHidden();
      await page.evaluate(() => window.__clip.ok());
      await expect(btn).toHaveText('Copied');
      await expect(row).toHaveClass(/is-copied/);
      await expect(toast).toBeVisible();
      // blocked straight after: the earlier success goes, and the same text is ready to copy by hand
      await btn.click();
      await page.evaluate(() => window.__clip.no());
      await expect(fb).toBeVisible();
      await expect(btn).toHaveText('Copy');
      await expect(row).not.toHaveClass(/is-copied/);
      await expect(toast).toBeHidden();
      await expect(fbText).toBeFocused();
      expect(await fbText.evaluate((x) => x.value === window.__clip.t && x.selectionStart === 0 && x.selectionEnd === x.value.length)).toBe(true);
      // the format changed before the browser answered: the new format's button claims nothing
      await btn.click();
      await page.locator(`#${P}fmt [data-fmt="ai"]`).click();
      await page.evaluate(() => window.__clip.ok());
      await expect(toast).toBeVisible();
      await expect(btn).toHaveText('Copy');
      // Copy for group chat, one tap on its own row, says the same when blocked
      if (key === 'experimental') {
        const group = page.locator(`#${P}group`);
        await group.click();
        await page.evaluate(() => window.__clip.no());
        await expect(fb).toBeVisible();
        await expect(group).not.toHaveClass(/is-copied/);
        await expect(toast).toBeHidden();
      }
    });
  });
}

/* Maps links (masters/maps-links, 3 Dec 2026, after a test where a route stop was a line of travel time and a suburb turned into a
   hotel): with a plan of more than four places, the map links under the full plan's lines and the whole route send every place as its coordinates, in the
   official formats, and never a name to search for. Phase 2 has no copy and keeps its own links. */
const LL = '-?\\d+(?:\\.\\d+)?,-?\\d+(?:\\.\\d+)?';
async function planOfPlaces(page, key) {
  await page.setViewportSize(PHONE);
  if (key === 'phase1') {
    await page.goto('/wireframes/prototype-pick-your-team-v2-frame.html?phone&reset');
    await settled(page);
    await page.evaluate(() => localStorage.setItem('v2:tp-pick-v1', JSON.stringify({ picked: ['Wales'], added: [
      { id: 'v2idea:syd-surry-hills', title: 'Surry Hills', day: '', unplaced: true, kind: 'v2idea', ref: 'syd-surry-hills' },
      { id: 'v2spot:fz-harbour', title: 'Harbour Square Fan Zone', day: '', unplaced: true, kind: 'v2spot', ref: 'fz-harbour' },
      { id: 'v2region:hunter-valley', title: 'Hunter Valley', day: '', unplaced: true, kind: 'v2region', ref: 'hunter-valley' },
      { id: 'v2region:road-trips-in-nsw', title: 'Road trips in NSW', day: '', unplaced: true, kind: 'v2region', ref: 'road-trips-in-nsw' },
      { id: 'kick:cabramatta', kind: 'kick', title: 'Cabramatta', day: '', unplaced: true, kick: { place: 'cabramatta', host_city: 'sydney' } },
      { id: 'kick:the-rocks', kind: 'kick', title: 'The Rocks', day: '', unplaced: true, kick: { place: 'the-rocks', host_city: 'sydney' } },   // the fan spot and watch party below are hidden in Phase 1 (3 Dec 2026)
      { id: 'kick:wp-scotland-the-rocks', kind: 'kick', title: 'The Rocks fan site', day: '', unplaced: true, kick: { place: 'wp-scotland-the-rocks', host_city: 'sydney' } }] })));
    await page.goto('/wireframes/prototype-pick-your-team-v2-frame.html?phone');
    await settled(page);
    await page.evaluate(() => window.v2Saved.open());
    await settled(page);
    await page.locator('#v2-sv-foot').getByRole('button', { name: /Share/ }).click();
  } else {
    await page.goto(`/wireframes/${CFG.prototypes[key].page}?phone&reset`);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.locator('button.tp-cal-d[aria-label^="Wed 13 Oct"]:visible').click();
    await page.locator('button.tp-cal-d[aria-label^="Wed 20 Oct"]:visible').click();
    await page.getByRole('button', { name: /^Next/ }).last().click();
    if (await page.locator('#tp-fc-ms:not([hidden])').count()) {   // Phase 2's Your matches (9 Dec 2026): nothing starts picked (19 Dec 2026), so pick the NSW ones
      await attendNSW(page);
      await page.getByRole('button', { name: /Next: your stay/ }).click();
    }
    await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await settled(page);
    // staying in Surry Hills, with an idea whose line is travel time, a product in Surry Hills, a place, a trip and a Drop goal save
    await page.evaluate(() => {
      const tp = window.tpPicker, t = tp.state.trip;
      tp.setTrip({ from: t.from, to: t.to, base: 'Surry Hills', party: t.party });
      tp.addItem({ id: 'i:syd-surry-hills', kind: 'place', idea: 'half', title: 'Surry Hills', kindLabel: 'Half-day idea', place: '15 to 30 min away from Surry Hills', day: 'Thu 14 Oct' });
      tp.addItem({ id: 'p:ph-sfs-cafe:Fri 15 Oct', kind: 'product', title: 'Bourke Street Bakery', kindLabel: 'Food and drink', place: 'Surry Hills', day: 'Fri 15 Oct' });
      tp.addItem({ id: 'poi:poi-sfs-4', kind: 'poi', poi: 'poi-sfs-4', title: 'Hall of Rugby Legends', kindLabel: 'Attraction', place: 'Moore Park', day: 'Fri 15 Oct' });
      tp.addItem({ id: 't:trip-blue-mountains', kind: 'trip', trip: 'day', tripId: 'trip-blue-mountains', title: 'Blue Mountains', kindLabel: 'Day trip', place: '2 hr by train from Sydney', day: 'Sun 17 Oct', start: 16 });
      tp.addItem({ id: 'kick:cabramatta', kind: 'kick', title: 'Cabramatta', day: '', unplaced: true, kick: { place: 'cabramatta', host_city: 'sydney' } });
    });
    await settled(page);
    const tg = page.locator('#tp-tl-toggle');
    if (await tg.isVisible()) { await tg.click(); await settled(page); }
    await page.locator('#tp-tl-share').click();
  }
  await settled(page);
}
for (const key of Object.keys(CFG.components['maps-links'].in)) {
  const p = settings('maps-links', key), P = settings('share-options', key).prefix + 'ss-';
  test(`Maps links, in ${p.name}: every place and the whole route go by coordinates, never a name`, async ({ page, context }) => {
    await planOfPlaces(page, key);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.locator(`#${P}copy`).click();
    const maps = page.locator(`#${P}peek-text a[aria-label^="Open "]`);
    expect(await maps.count()).toBeGreaterThanOrEqual(10);   // five places or more, each in Google Maps and Apple Maps
    const links = await maps.evaluateAll((as) => as.map((a) => a.href)), says = await maps.evaluateAll((as) => as.map((a) => a.getAttribute('aria-label')));
    for (const u of links) expect(u).toMatch(new RegExp(`^(https://www\\.google\\.com/maps/search/\\?api=1&query=${LL}|https://maps\\.apple\\.com/\\?ll=${LL}&q=[^&]+)$`));
    const route = await page.locator(`#${P}route a`).getAttribute('href');
    expect(route).toMatch(new RegExp(`^https://www\\.google\\.com/maps/dir/\\?api=1&origin=${LL}&destination=${LL}&waypoints=${LL}(%7C${LL})+$`));
    // no travel line and no suburb searched for by name
    expect([route, ...links].join(' ')).not.toMatch(/min%20|Surry%20Hills%2C|%2C%20NSW/);
    // Experimental: something not placed on a day yet (Cabramatta, from Drop goal) has its map links but is not on the route
    if (key === 'experimental') {
      expect(says).toContainEqual(expect.stringMatching(/Cabramatta/));
      expect(route).not.toContain('-33.8945,150.9372');
    }
    // a region with no centre point (Road trips in NSW) is left out rather than searched for
    expect(says).not.toContainEqual(expect.stringMatching(/Road trips/));
    // Copy takes the text with one Google Maps link per place, and no calendar links (they run to some 300 characters each)
    await page.locator(`#${P}peek-copy`).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect((copied.match(/\n  Map: https:\/\/www\.google\.com\/maps\/search\//g) || []).length).toBe(links.length / 2);
    expect(copied).not.toMatch(/calendar\.google|outlook|maps\.apple/);
  });
}
