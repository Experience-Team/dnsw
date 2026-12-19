// Where the matches are, the shared component (masters/where-the-matches, 1 Dec 2026). One set of tests, run on every prototype that
// has a copy: the prototypes and their settings come from masters/prototypes.json, so a prototype that gains the component gains
// these tests. Each prototype's own spec keeps what is about its page around the component (the pick moment, the order of sections).
import { test, expect } from '@playwright/test';
import { settled } from './helpers.js';
import { readFileSync } from 'node:fs';

const CFG = JSON.parse(readFileSync(new URL('../../public/wireframes/masters/prototypes.json', import.meta.url), 'utf8'));
const PHONE = { width: 390, height: 844 }, WIDE = { width: 1440, height: 900 };

for (const [key, addons] of Object.entries(CFG.components['where-the-matches'].in)) {
  const p = CFG.prototypes[key], id = `${p.prefix}wm`;
  // FANS: the Fan zones and screenings layer; off in Phase 1 (its token reads the window.v2Fans switch), which has no fan zone or pub data yet (3 Dec 2026, asked for)
  const FANS = ((CFG.components['where-the-matches'].settings || {})[key] || {}).tokens?.FANS === 'true';
  const url = (extra = 'reset') => `/wireframes/${p.page}?${['phone', 'theme=hifi', extra].filter(Boolean).join('&')}`;
  const $ = (s) => `#${id}${s}`;
  // WMLIST: the row of match cards under the map; off in Phase 2 (18 Dec 2026, Mopo), where a stadium's sheet and You're following list the matches
  const LIST = ((CFG.components['where-the-matches'].settings || {})[key] || {}).tokens?.WMLIST !== 'false';
  // A prototype with Make more of match day in the stadium sheet: the one whose page keeps its own plan (Phase 2)
  const MATCHDAY = key === 'experimental';
  async function open(page, extra = 'reset', size = PHONE) {
    await page.setViewportSize(size);
    await page.goto(url(extra));
    await expect(page.locator($('-cities > li')).first()).toBeAttached();
    if (LIST) await expect(page.locator($('-list > li')).first()).toBeAttached();
  }
  // The list's checks, where the prototype has the list
  const listHas = async (page, n) => { if (LIST) await expect(rows(page)).toHaveCount(n); };
  const countIs = async (page, t) => { if (LIST) await expect(page.locator($('-count'))).toHaveText(t); };
  const rows = (page) => page.locator(`${$('-list')} > li.${id}-m`);
  const whose = (page, w) => page.locator(`${$('-filters')} [data-${id}-whose="${w}"]`);
  // The later rounds are always listed, after the group matches (14 Dec 2026: the Later rounds switch is gone)
  const shown = (n) => `${n} of 17 matches in NSW`;
  const city = (page, c) => page.locator(`${$('-map')} [data-${id}-city="${c}"]`);
  // The city buttons are on the full screen map only (14 Dec 2026): open it first
  const fullBtn = (page) => page.locator(`${$('-map')} .${id}-full`);
  const isFull = (page) => page.locator($('-map')).evaluate((m) => m.classList.contains('is-full'));
  const openFull = async (page) => { if (!(await isFull(page))) { await fullBtn(page).click(); await expect(page.locator($('-map'))).not.toHaveClass(/is-grow/); await settled(page); } };
  // Narrow to a city: a city button on the full screen map, which moves only the map
  const toCity = async (page, c) => { await openFull(page); await city(page, c).click(); };
  // Back to every match: press the city that is on again, and close the full screen map
  const toAll = async (page) => { const on = page.locator(`${$('-map')} [data-${id}-city][aria-pressed="true"]`); if (await on.count()) await on.click(); if (await isFull(page)) { await fullBtn(page).click(); await expect(page.locator($('-map'))).not.toHaveClass(/is-full/); } };
  const pin = (page, v) => page.locator(`${$('-map')} [data-${id}-venue="${v}"]`);
  // The team, through the page's own picker (one team followed)
  const follow = (page, team) => page.evaluate(([g, t]) => { const tp = window[g]; tp.state.picked.slice().forEach((n) => tp.pickTeam(n)); if (t) tp.pickTeam(t); }, [p.picker, team]);

  test.describe(`Where the matches are, in ${p.name}`, () => {
    test('with no team: every NSW match, with when, where, kick-off and a Tickets link', async ({ page }) => {
      await open(page);
      await expect(page.locator($('-title'))).toHaveText(key === 'experimental' ? 'Matches' : 'Where the matches are');
      expect(await page.locator($('-title')).evaluate((e) => e.tagName.toLowerCase())).toBe(p.heading);
      await expect(page.locator($('-intro'))).toHaveText(key === 'experimental' ? 'Two host cities, and plenty of NSW within reach between matches.' : 'Two host cities, three stadiums. Pins show where the matches are.');
      await listHas(page, 17);
      await countIs(page, shown(17));
      // With no team there is no whose-matches choice and no Later rounds switch; the city buttons wait for the full screen map
      await expect(page.locator(`${$('-filters')} [data-${id}-whose]`)).toHaveCount(0);
      await expect(page.locator(`[data-${id}-later]`)).toHaveCount(0);
      await expect(page.locator(`${$('-map')} .${id}-jump`)).toBeHidden();
      await openFull(page);
      await expect(page.locator(`${$('-map')} [data-${id}-city]`)).toHaveText(['Sydney', 'Newcastle']);
      await fullBtn(page).click();
      await expect(page.locator(`${$('-map')} .${id}-jump`)).toBeHidden();
      await expect(page.locator(`${$('-map')} .${id}-pin:not(.is-off)`)).toHaveCount(3);
      // No row of cards under the map where WMLIST is off (Phase 2, 18 Dec 2026): the cities lead straight on to Plan your 3rd half
      if (!LIST) { await expect(page.locator(`${$('-list')}, ${$('-count')}, ${$('-nav')}, ${$('-sample')}`)).toHaveCount(0); return; }
      await expect(rows(page).first()).toContainText('Sun 3 Oct');
      await expect(rows(page).first()).toContainText('Japan v Samoa');
      await expect(rows(page).first()).toContainText('Newcastle Stadium, Newcastle');
      await expect(rows(page).first()).toContainText('12:15pm Sydney time');
      await expect(rows(page).nth(9)).toContainText('Teams to be decided');
      const tix = rows(page).first().locator(`a.${id}-m-tix`);
      await expect(tix).toHaveText(/Tickets on the official site/);
      await expect(tix).toHaveAttribute('target', '_blank');
      expect(await tix.getAttribute('rel')).toContain('noopener');
      // Both teams' flags on every pool match, team picked or not (2 Dec 2026): 9 pool matches, so 18 flags; later rounds have none
      await expect(page.locator(`${$('-list')} .${id}-m-fl`)).toHaveCount(18);
      await expect(rows(page).nth(9).locator(`.${id}-m-fl`)).toHaveCount(0);
    });

    // WMOPEN (14 Dec 2026, asked for after round 2 of testing): in Phase 2 a tap on a card opens the match's sheet, where it can
    // be added; Phase 1's cards open nothing
    const OPENS = ((CFG.components['where-the-matches'].settings || {})[key] || {}).tokens?.WMOPEN === 'true';
    test(OPENS ? 'a tap on a match card opens its sheet, and Add puts it on the plan' : 'a match card opens nothing, only its Tickets link', async ({ page }) => {
      await open(page);
      const card = rows(page).first();
      if (!OPENS) { await expect(card.locator(`.${id}-m-open`)).toHaveCount(0); return; }
      if (!LIST) return;   // no cards (Phase 2): a stadium sheet's matches open their sheets the same way
      await card.scrollIntoViewIfNeeded();
      await card.locator(`.${id}-m-open`).click({ position: { x: 40, y: 30 } });
      const pm = page.locator('#tp-pm');
      await expect(pm.locator('#tp-pm-title')).toContainText('Japan v Samoa');
      const add = pm.locator('.tp-pm-add');
      await expect(add).toHaveAttribute('aria-pressed', 'false');
      await add.click();
      await expect(add).toHaveAttribute('aria-pressed', 'true');
      await expect(pm).toContainText('Japan v Samoa added to your plan');
      // The Tickets link on the card still goes to the official site, above the card's button
      await page.keyboard.press('Escape'); await settled(page);
      const tix = card.locator(`a.${id}-m-tix`), b = await tix.boundingBox();
      expect(await page.evaluate(([x, y]) => document.elementFromPoint(x, y)?.closest('a')?.className || '', [b.x + 10, b.y + b.height / 2])).toContain(`${id}-m-tix`);
    });

    test('a team: its own matches first, its chip, its flag on its rows, and back to every match when dropped', async ({ page }) => {
      await open(page);
      await follow(page, 'France');
      await expect(page.locator($('-intro'))).toHaveText('France in NSW: 1 match. Pins show where.');
      await expect(page.locator(`${$('-filters')} [aria-pressed="true"]`)).toHaveText('France’s matches');
      // France's one NSW match, then the 8 later rounds (always listed, 14 Dec 2026)
      await listHas(page, 9);
      if (LIST) {
        await expect(rows(page).nth(1)).toContainText('Teams to be decided');
        await expect(rows(page).first()).toHaveClass(/is-yours/);
        await expect(rows(page).first().locator(`.${id}-m-fl img, .${id}-m-fl .tp-fl`).first()).toBeAttached();
      }
      await countIs(page, shown(9));
      // All matches: every match; the count says what is showing
      await whose(page, 'all').click();
      await expect(whose(page, 'all')).toHaveAttribute('aria-pressed', 'true');
      await expect(whose(page, 'all')).toBeFocused();
      await listHas(page, 17);
      await countIs(page, shown(17));
      await whose(page, 'team').click();
      await listHas(page, 9);
      await whose(page, 'all').click();
      await listHas(page, 17);
      if (LIST) await expect(page.locator(`${$('-list')} li.is-yours`)).toHaveCount(1);
      await follow(page, null);
      await expect(page.locator(`${$('-filters')} [data-${id}-whose]`)).toHaveCount(0); await listHas(page, 17);
      await expect(page.locator(`${$('-list')} li.is-yours`)).toHaveCount(0);
    });

    test('a team with no NSW match: every NSW match, and the line says why', async ({ page }) => {
      await open(page);
      await follow(page, 'Argentina');
      await listHas(page, 17);
      await countIs(page, 'Argentina have no matches in NSW, so every NSW match is shown. ' + shown(17));
      await expect(page.locator($('-intro'))).toHaveText(key === 'experimental' ? 'Two host cities, and plenty of NSW within reach between matches.' : 'Two host cities, three stadiums. Pins show where the matches are.');
      await expect(page.locator(`${$('-filters')} [data-${id}-whose]`)).toHaveCount(0);
      await expect(page.locator(`${$('-list')} li.is-yours`)).toHaveCount(0);
    });

    test('the city buttons, on the full screen map, move only the map; press again to go back, and closing fits the matches again', async ({ page }) => {
      await open(page);
      await page.locator($('-map')).scrollIntoViewIfNeeded();
      await settled(page);
      const small = await page.evaluate((id) => document.querySelector(`#${id}-map .${id}-map-img`).getBoundingClientRect().width, id);
      await openFull(page);
      const scale = () => page.evaluate((id) => document.querySelector(`#${id}-map .${id}-map-img`).getBoundingClientRect().width, id);
      const view = () => page.evaluate((id) => { const r = document.querySelector(`#${id}-map .${id}-map-img`).getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }, id);
      const wide = await scale(), all = await view(), y = () => page.locator($('-map')).evaluate((m) => Math.round(m.getBoundingClientRect().top));
      const top = await y();
      await city(page, 'Newcastle').click(); await settled(page);
      await expect(city(page, 'Newcastle')).toHaveAttribute('aria-pressed', 'true');
      await expect(city(page, 'Newcastle')).toBeFocused();
      // On a tall phone the full screen map already takes in the ideas around both cities, so it moves to Newcastle more than it zooms
      expect(await view(), 'moved to Newcastle').not.toEqual(all);
      await listHas(page, 17);                       // the list is not narrowed
      expect(await y(), 'the map did not move').toBe(top);
      await city(page, 'Sydney').click(); await settled(page);
      await expect(city(page, 'Sydney')).toHaveAttribute('aria-pressed', 'true');
      await expect(city(page, 'Newcastle')).toHaveAttribute('aria-pressed', 'false');
      await city(page, 'Sydney').click(); await settled(page);
      await expect(city(page, 'Sydney')).toHaveAttribute('aria-pressed', 'false');
      expect(await scale(), 'back to every stadium').toBeCloseTo(wide, 0);
      // A city left on when the full screen map closes: the small map fits the matches again, with no city buttons
      await city(page, 'Newcastle').click(); await settled(page);
      await fullBtn(page).click(); await expect(page.locator($('-map'))).not.toHaveClass(/is-full/); await settled(page);
      await expect(page.locator(`${$('-map')} .${id}-jump`)).toBeHidden();
      expect(await scale(), 'the small map fits every stadium again').toBeCloseTo(small, 0);
      await openFull(page);
      await expect(city(page, 'Newcastle')).toHaveAttribute('aria-pressed', 'false');
    });

    // A stadium pin opens the stadium's details (3 Dec 2026; until then it narrowed the list): its matches in NSW by date, the team
    // picked's marked, each with Tickets. The list stays as it was; the cross, Escape or a tap outside close it, focus back on the pin
    test('a stadium pin opens its details: the stadium and its matches, and the list stays as it was', async ({ page }) => {
      await open(page);
      await settled(page);
      const before = LIST ? await rows(page).count() : 0, sh = page.locator(`.${id}-sheet`);
      await pin(page, 'Newcastle Stadium').click();
      await expect(sh).toBeVisible();
      await expect(page.locator(`#${id}-sh-k`)).toHaveText('Stadium');
      await expect(page.locator(`#${id}-sh-title`)).toHaveText('Newcastle Stadium');
      await expect(page.locator(`#${id}-sh-title`)).toBeFocused();
      await expect(sh.locator(`.${id}-sh-ms > li`)).toHaveCount(4);
      await expect(sh.locator(`.${id}-sh-ms a.${id}-m-tix`)).toHaveCount(4);
      expect(await sh.locator(`.${id}-sh-ms .${id}-m-d`).allTextContents()).toEqual(['Sun 3 Oct', 'Mon 4 Oct', 'Mon 11 Oct', 'Sun 17 Oct']);
      await page.keyboard.press('Escape');
      await expect(sh).toBeHidden();
      await expect(pin(page, 'Newcastle Stadium')).toBeFocused();
      await listHas(page, before);                                   // the list is not narrowed
      // the team picked's matches are marked (France: one NSW match, so theirs is the one pin lit)
      await follow(page, 'France');
      await listHas(page, 9);                                        // the list follows France first, then the later rounds
      await settled(page);
      await pin(page, 'Sydney Football Stadium').locator(`.${id}-pin-n`).click();   // its name: zoomed out, Olympic Park's pin sits close by
      await expect(sh.locator(`.${id}-sh-ms .${id}-m.is-yours`)).toHaveCount(1);
      await expect(sh.locator(`.${id}-sh-ms .${id}-m.is-yours`)).toContainText('France v Samoa');
      await expect(sh).toContainText('1 of them France');
      await page.locator(`[data-${id}-sh-x]`).click();
      await expect(sh).toBeHidden();
    });

    // 18 Dec 2026 (Mopo): the stadium's sheet links to the stadium's own page, and in Phase 2 offers places near it for match day,
    // each with Add, which puts it on the shortlist like any add from a map; Phase 1's plan does not read them, so it has none
    test('a stadium sheet links to the stadium\'s page' + (MATCHDAY ? ', and its match day places go to the shortlist' : ''), async ({ page }) => {
      await open(page);
      await page.locator(`[data-${id}-city="Sydney Football Stadium"]`).click();
      const sh = page.locator(`.${id}-sheet`);
      await expect(sh).toBeVisible();
      const site = sh.locator(`.${id}-sh-out a`);
      await expect(site).toHaveText(/Stadium website/);
      await expect(site).toHaveAttribute('href', 'https://www.allianzstadium.com.au/');
      await expect(site).toHaveAttribute('target', '_blank');
      const md = sh.locator(`.${id}-sh-md > li`);
      if (!MATCHDAY) { await expect(md).toHaveCount(0); return; }
      await expect(sh.getByRole('heading', { name: 'Make more of match day' })).toBeVisible();
      await expect(md).toHaveCount(4);
      await expect(md.first()).toContainText('The Grandstand Deli');
      await expect(md.first()).toContainText('Food and drink');
      const add = md.nth(1).locator('[data-map-add]');
      await add.scrollIntoViewIfNeeded();
      await expect(add).toHaveAttribute('aria-pressed', 'false');
      await add.click();
      await expect(add).toHaveAttribute('aria-pressed', 'true');
      await expect(add).toContainText('On your shortlist');
      expect(await page.evaluate(() => window.v1Deck.piled())).toBe(1);
      // kept: closed, reopened from its pin, it still reads as on the shortlist; a second press takes it off
      await page.keyboard.press('Escape'); await expect(sh).toBeHidden();
      await pin(page, 'Sydney Football Stadium').locator(`.${id}-pin-n`).click();
      await expect(add).toHaveAttribute('aria-pressed', 'true');
      await add.click();
      await expect(add).toHaveAttribute('aria-pressed', 'false');
      expect(await page.evaluate(() => window.v1Deck.piled())).toBe(0);
      // Newcastle's sheet has its own places
      await page.keyboard.press('Escape'); await expect(sh).toBeHidden();
      await page.locator(`[data-${id}-city="Newcastle Stadium"]`).click();
      await expect(md).toHaveCount(3);
      await expect(md.first()).toContainText('Broadmeadow Brew Yard');
    });

    test('on a phone the whose-matches choice sits inside the margins, and nothing scrolls sideways', async ({ page }) => {
      await open(page);
      await follow(page, 'France');
      const g = await page.evaluate((s) => { const f = document.querySelector(s), sc = document.querySelector('#tp-phone .tp-body'), m = document.querySelector(s.replace('-filters', '-map')).getBoundingClientRect();
        const cs = [...f.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
        return { inside: cs.every((r) => r.left >= m.left - 1 && r.right <= m.right + 1), sideways: sc.scrollWidth - sc.clientWidth, rowScroll: f.scrollWidth - f.clientWidth }; }, $('-filters'));
      expect(g).toEqual({ inside: true, sideways: 0, rowScroll: 0 });
    });

    // The Phase 2 desktop panel groups the filters and venues to the left of the map.
    test('the whose-matches choice follows the intro and stays clear of the map', async ({ page }) => {
      for (const size of [PHONE, WIDE]) {
        await open(page, 'reset', size);
        await follow(page, 'France');
        await settled(page);
        const sidePanel = key === 'experimental' && size === WIDE;
        const boxes = await page.locator($('')).evaluate((root) => {
          const rect = (suffix) => document.getElementById(root.id + suffix)?.getBoundingClientRect();
          return { intro: rect('-intro'), filters: rect('-filters'), map: rect('-map'), cities: rect('-cities'), count: rect('-count'),
            plan: root.querySelector('[data-view="plan"]').getBoundingClientRect() };
        });
        expect(boxes.filters.top).toBeGreaterThanOrEqual(boxes.intro.bottom);
        if (sidePanel) {
          for (const item of [boxes.filters, boxes.cities, boxes.plan]) expect(item.right).toBeLessThanOrEqual(boxes.map.left);
          expect(boxes.plan.top).toBeGreaterThanOrEqual(boxes.cities.bottom);
        } else {
          expect(boxes.filters.bottom).toBeLessThanOrEqual(boxes.map.top);
          expect(boxes.cities.top).toBeGreaterThanOrEqual(boxes.map.bottom);
        }
        if (boxes.count) expect(boxes.count.top).toBeGreaterThanOrEqual(boxes.map.bottom);
      }
    });

    // The matches as a row of cards with a dot per card (2 Dec 2026): the row runs to the screen's edge, the first card lines up
    // with the margin, the dot follows the card at the row's start, and a filter starts the row again with a dot per card
    test('the matches are a row of cards that scrolls sideways, with a dot per card', async ({ page }) => {
      test.skip(!LIST, 'no row of cards in this prototype (WMLIST)');
      await open(page);
      const pager = page.locator(`${$('-pager')} > span`), on = () => page.locator(`${$('-pager')} > .is-on`).evaluate((d) => [...d.parentNode.children].indexOf(d));
      await expect(pager).toHaveCount(17);
      await page.locator($('-list')).scrollIntoViewIfNeeded();
      await settled(page);
      const g = await page.evaluate((s) => { const l = document.querySelector(s + '-list'), c = l.querySelector('li').getBoundingClientRect(), w = document.querySelector(s + '-count').getBoundingClientRect(), sc = l.closest('.tp-body');
        return { first: Math.round(c.left - w.left), right: Math.round(l.getBoundingClientRect().right), edge: sc.getBoundingClientRect().left + sc.clientWidth, sideways: sc.scrollWidth - sc.clientWidth }; }, '#' + id);
      expect(g.first).toBe(0);
      expect(g.right).toBe(Math.round(g.edge));
      expect(g.sideways).toBe(0);
      expect(await on()).toBe(0);
      await page.locator($('-list')).evaluate((l) => l.scrollBy({ left: (l.children[1].offsetLeft - l.children[0].offsetLeft) * 3 }));
      await expect.poll(on).toBe(3);
      await follow(page, 'France'); await expect(pager).toHaveCount(9);
      await expect.poll(on).toBe(0);
      expect(await page.locator($('-list')).evaluate((l) => l.scrollLeft)).toBe(0);
    });

    // One name per venue (3 Dec 2026): the pins, the match cards and a stadium's sheet all take the venue's name from one place,
    // cnVenueName in concepts-fixtures.js. Renamed there, every one follows
    test('one name per venue: renamed in the data, the pins, cards and stadium sheet all follow', async ({ page }) => {
      await page.route('**/concepts-fixtures.js', async (route) => {
        const r = await route.fetch(); const body = (await r.text()).replace("'Stadium Australia': 'Stadium Australia'", "'Stadium Australia': 'Renamed Park'");
        await route.fulfill({ response: r, body });
      });
      await open(page);
      await settled(page);
      const label = await pin(page, 'Stadium Australia').locator(`.${id}-pin-n`).innerText();
      const cards = await page.locator(`${$('-list')} > li.${id}-m`).allInnerTexts();
      await pin(page, 'Stadium Australia').click();
      const title = await page.locator(`#${id}-sh-title`).innerText();
      expect(label).toContain('Renamed Park');
      expect(title).toBe('Renamed Park');
      if (LIST) expect(cards.filter((t) => t.includes('Renamed Park')).length).toBeGreaterThan(0);
      expect(cards.some((t) => t.includes('Stadium Australia'))).toBe(false);
    });

    test('on desktop, Previous and Next move the row a card at a time and stop at either end', async ({ page }) => {
      test.skip(!LIST, 'no row of cards in this prototype (WMLIST)');
      await open(page, 'reset', WIDE);
      const prev = page.getByRole('button', { name: 'Previous matches' }), next = page.getByRole('button', { name: 'Next matches' });
      const on = () => page.locator(`${$('-pager')} > .is-on`).evaluate((d) => [...d.parentNode.children].indexOf(d));
      await next.scrollIntoViewIfNeeded();
      await expect(prev).toBeDisabled();
      await next.click();
      await expect.poll(on).toBe(1);
      await expect(prev).toBeEnabled();
      await page.locator($('-list')).evaluate((l) => { l.scrollLeft = l.scrollWidth; });
      await expect(next).toBeDisabled();
      await expect.poll(on).toBe(16);
      await prev.click();
      await expect(next).toBeEnabled();
    });

    // Full screen (2 Dec 2026): the icon in the map's corner opens it over the whole screen with the page behind out of reach; the cross
    // or Escape puts it back where it was, focus returns to the icon, and a pin's sheet stacks over it
    for (const size of [PHONE, WIDE]) {
      test(`the map opens full screen and closes back into its place (${size.width} wide)`, async ({ page }) => {
        await open(page, 'reset', size);
        const map = page.locator($('-map')), btn = map.locator(`.${id}-full`);
        await map.scrollIntoViewIfNeeded();
        await settled(page);
        const before = await map.boundingBox();
        await expect(btn).toHaveAccessibleName('Show the map full screen');
        await btn.click();
        await expect(btn).toHaveAccessibleName('Close the full screen map');
        await expect(btn).toBeFocused();
        await settled(page);
        const box = await map.boundingBox(), phone = await page.locator('#tp-phone').boundingBox();
        expect([box.x, box.y, box.width, box.height].map(Math.round)).toEqual([phone.x, phone.y, phone.width, phone.height].map(Math.round));
        expect(await page.locator('#tp-phone .tp-body').evaluate((b) => b.inert)).toBe(true);
        // a pin's details sheet stacks over the full screen map; closing it leaves the map open (check 10)
        await pin(page, 'Newcastle Stadium').click();
        await expect(page.locator(`.${id}-sheet`)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.locator(`.${id}-sheet`)).toBeHidden();
        await expect(btn).toHaveAccessibleName('Close the full screen map');
        await page.keyboard.press('Escape');
        await expect(btn).toHaveAccessibleName('Show the map full screen');
        await expect(btn).toBeFocused();
        await settled(page);
        const after = await map.boundingBox();
        expect(Math.abs(after.y - before.y)).toBeLessThan(2);
        expect(Math.round(after.height)).toBe(Math.round(before.height));
        expect(await page.locator('#tp-phone .tp-body').evaluate((b) => b.inert)).toBe(false);
        await btn.click();
        await expect(btn).toHaveAccessibleName('Close the full screen map');
        // Close once the map has finished opening, as a person sees it: while it grows the cross sits outside the cut, and
        // Phase 2 (frozen, 3 Dec 2026) still shows it then, so a press at that moment would land on the page underneath
        await expect(map).not.toHaveClass(/is-grow/);
        await btn.click();
        await expect(btn).toHaveAccessibleName('Show the map full screen');
      });
    }

    // Pinch to zoom (3 Dec 2026, asked for): two fingers zoom the map, one finger then drags
    // it, a pinch back out settles on the overview, and at the overview one finger scrolls the page. A pin still opens after a pinch.
    test('pinch zooms the map', async ({ browser }) => {
      const ctx = await browser.newContext({ viewport: PHONE, hasTouch: true, isMobile: true });
      const page = await ctx.newPage();
      await page.goto(url());
      const map = page.locator($('-map'));
      await map.scrollIntoViewIfNeeded();
      await settled(page);
      const cdp = await ctx.newCDPSession(page);
      const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((q, i) => ({ x: q[0], y: q[1], id: i })) });
      const scale = () => map.evaluate((el) => +/scale\(([\d.]+)\)/.exec(el.querySelector('svg').style.transform)[1]);
      const tf = () => map.evaluate((el) => el.querySelector('svg').style.transform);
      const gesture = async (from, to, steps = 20) => {
        await touch('touchStart', from);
        for (let i = 1; i <= steps; i++) { await touch('touchMove', from.map((f, k) => [f[0] + (to[k][0] - f[0]) * i / steps, f[1] + (to[k][1] - f[1]) * i / steps])); await page.waitForTimeout(16); }
        await touch('touchEnd', []);
        await settled(page);
      };
      const r = await map.boundingBox(), x = r.x + r.width * 0.45, y = r.y + r.height * 0.75, s0 = await scale();
      await gesture([[x - 20, y], [x + 20, y]], [[x - 120, y], [x + 120, y]]);
      expect(await scale()).toBeGreaterThan(s0 * 3);
      await expect(map).toHaveClass(/is-zoomed/);
      // zoomed in, one finger drags the map and not the page
      const t0 = await tf(), top0 = (await map.boundingBox()).y;
      await gesture([[x, y]], [[x + 80, y - 40]], 12);
      expect(await tf()).not.toBe(t0);
      expect(Math.abs((await map.boundingBox()).y - top0)).toBeLessThan(2);
      // a pin still opens its sheet after a pinch
      await pin(page, 'Sydney Football Stadium').tap();
      await expect(page.locator(`.${id}-sheet`)).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.locator(`.${id}-sheet`)).toBeHidden();
      expect(await scale()).toBeGreaterThan(s0 * 3);   // the zoom stays while nothing moves the map on purpose
      // pinched back out, it settles on the overview, and one finger scrolls the page again
      const r2 = await map.boundingBox(), x2 = r2.x + r2.width / 2, y2 = r2.y + r2.height / 2;
      await gesture([[x2 - 150, y2], [x2 + 150, y2]], [[x2 - 10, y2], [x2 + 10, y2]], 24);
      expect(await scale()).toBeCloseTo(s0, 3);
      await expect(map).not.toHaveClass(/is-zoomed/);
      const top1 = (await map.boundingBox()).y;
      await gesture([[x2, y2 + 40]], [[x2, y2 - 80]], 12);
      expect((await map.boundingBox()).y).toBeLessThan(top1 - 40);
      // a city on the map, a filter or full screen starts again from the view that fits
      await map.scrollIntoViewIfNeeded(); await settled(page);
      const r3 = await map.boundingBox();
      await gesture([[r3.x + 150, r3.y + 120], [r3.x + 190, r3.y + 120]], [[r3.x + 60, r3.y + 120], [r3.x + 280, r3.y + 120]]);
      await expect(map).toHaveClass(/is-zoomed/);
      await map.locator(`.${id}-full`).tap();
      await expect(map).not.toHaveClass(/is-zoomed/);
      await ctx.close();
    });

    // Agreed 2 Dec 2026: on desktop the map runs across the column, wider than tall, and the cards sit under it, starting at the
    // column and running to the window's edge
    test('on desktop the cards sit under the map, which runs across the column', async ({ page }) => {
      test.skip(!LIST, 'no row of cards in this prototype (WMLIST)');
      await open(page, 'reset', WIDE);
      const g = await page.evaluate((s) => { const m = document.querySelector(s + '-map').getBoundingClientRect(), l = document.querySelector(s + '-list'), c = l.querySelector('li').getBoundingClientRect(), w = document.querySelector(s).getBoundingClientRect();
        return { under: m.bottom <= c.top, full: Math.abs(m.width - w.width) < 1, wide: m.width > m.height * 2, first: Math.abs(c.left - w.left) < 1 }; }, '#' + id);
      expect(g).toEqual({ under: true, full: true, wide: true, first: true });
    });

    test('the map fits its pins, and its labels stay inside it and clear of each other', async ({ page }) => {
      const check = async (label) => {
        const r = await page.evaluate((id) => {
          const box = document.getElementById(id + '-map').getBoundingClientRect();
          // With city buttons the other city's stadiums stay lit and can sit at or beyond the frame's edge: only the pins wholly in view are checked
          const ls = [...document.querySelectorAll(`#${id}-map .${id}-pin:not(.is-off)`)].map((p) => ({ l: p.querySelector(`.${id}-pin-l`).getBoundingClientRect(), d: p.querySelector(`.${id}-pin-i`).getBoundingClientRect() }))
            .filter(({ d }) => (d.left >= box.left && d.right <= box.right && d.top >= box.top && d.bottom <= box.bottom));
          const inside = ls.every(({ l, d }) => l.left >= box.left - 1 && l.right <= box.right + 1 && l.top >= box.top - 1 && l.bottom <= box.bottom + 1 && d.left >= box.left && d.right <= box.right && d.top >= box.top && d.bottom <= box.bottom);
          let overlap = false;
          for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
            const a = ls[i].l, b = ls[j].l;
            if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlap = true;
          }
          return { n: ls.length, inside, overlap };
        }, id);
        expect(r.inside, label + ': labels and pins inside the map').toBe(true);
        expect(r.overlap, label + ': no two labels overlap').toBe(false);
        return r.n;
      };
      for (const size of [PHONE, { width: 1280, height: 800 }]) {
        await open(page, 'reset', size);
        await page.locator($('-map')).scrollIntoViewIfNeeded();
        await settled(page);
        expect(await check('no team')).toBe(3);
        await toCity(page, 'Sydney'); await settled(page);
        expect(await check('Sydney')).toBe(2);
        await toCity(page, 'Newcastle'); await settled(page);
        expect(await check('Newcastle')).toBe(1);
        await toAll(page); await settled(page);
        for (const team of ['France', 'Italy', 'Ireland']) {
          await follow(page, team); await settled(page);
          await check(team);
        }
      }
    });

    if (addons.includes('layers')) {
      test('with Ideas on, the map zooms out to take in the outer ideas, and back in with Ideas off; no idea sits in a stadium pin\'s tap area', async ({ page }) => {
        await open(page);
        await page.locator($('-map')).scrollIntoViewIfNeeded();
        await settled(page);
        const dot = (k) => page.locator(`[data-${id}-dot="idea:${k}"]`);
        // How big the base map is drawn: larger means zoomed in
        const scale = () => page.evaluate((id) => document.querySelector(`#${id}-map .${id}-map-img`).getBoundingClientRect().width, id);
        // Seal Rocks, Port Stephens and Hawkesbury, beyond the stadiums, are inside the frame
        for (const k of ['ncl-seal-rocks', 'ncl-port-stephens', 'syd-hawkesbury']) await expect(dot(k), k).not.toHaveClass(/is-away/);
        const wide = await scale();
        await page.locator(`[data-${id}-layer="ideas"]`).click(); await settled(page);
        expect(await scale(), 'Ideas off zooms in').toBeGreaterThan(wide);
        await page.locator(`[data-${id}-layer="ideas"]`).click(); await settled(page);
        expect(await scale(), 'Ideas on zooms back out').toBeCloseTo(wide, 0);
        // Showing only Newcastle still zooms in to that city
        await toCity(page, 'Newcastle'); await settled(page);
        expect(await scale()).toBeGreaterThan(wide);
        await toAll(page); await settled(page);
        // Every idea shown can be tapped: none sits inside a stadium pin's tap area
        await expect(page.locator(`${$('-map')} .${id}-dots`)).not.toHaveClass(/is-out/);
        const clash = await page.evaluate((id) => {
          const pins = [...document.querySelectorAll(`#${id}-map .${id}-pin:not(.is-off)`)].map((e) => e.getBoundingClientRect());
          return [...document.querySelectorAll(`.${id}-dot.is-idea:not(.is-away):not(.is-under) i`)].filter((i) => {
            const r = i.getBoundingClientRect();
            return pins.some((q) => r.left < q.right && q.left < r.right && r.top < q.bottom && q.top < r.bottom);
          }).map((i) => i.parentElement.getAttribute(`data-${id}-dot`));
        }, id);
        expect(clash).toEqual([]);
      });

      test('the layers add-on: ideas from the start, fan zones when switched on, and a pin opens its sheet (with Add under the picture where the plan keeps it)', async ({ page }) => {
        await open(page);
        await page.locator($('-map')).scrollIntoViewIfNeeded();
        const layer = (k) => page.locator(`[data-${id}-layer="${k}"]`);
        await expect(layer('ideas')).toHaveAttribute('aria-pressed', 'true');
        if (FANS) await expect(layer('fans')).toHaveAttribute('aria-pressed', 'false');
        else await expect(layer('fans')).toHaveCount(0);
        const shown = (k) => page.locator(`.${id}-dot.is-${k}:not(.is-away):not(.is-under)`);
        await expect.poll(() => shown('idea').count()).toBeGreaterThan(2);
        await expect(page.locator(`.${id}-dot.is-spot`)).toHaveCount(0);
        if (FANS) {
          await layer('fans').click();
          await expect.poll(() => shown('spot').count()).toBeGreaterThan(0);
        }
        // the map has settled before a pin is chosen (the names are placed once the pins stop moving)
        await expect(page.locator(`${$('-map')} .${id}-dots`)).not.toHaveClass(/is-out/);
        // A pin's names are placed after the pins stop, which can hide a pin under a name a moment later (is-under), so choose one
        // that is showing when it is pressed, and choose again if the map moved on first, as a person would
        const dot = page.locator(`.${id}-dot.is-idea:not(.is-away):not(.is-under):not(.no-l)`).first();
        let key;
        await expect(async () => {
          key = await dot.getAttribute(`data-${id}-dot`);
          await page.locator(`[data-${id}-dot="${key}"] i`).click({ timeout: 2000 });
        }).toPass({ timeout: 20000 });
        await expect(page.locator(`#${id}-sh-title`)).toBeFocused();
        // Add under the picture, on the right (Phase 1 since 2 Dec 2026, Experimental since 3 Dec)
        const g = await page.evaluate((id) => { const a = document.querySelector(`.${id.split('-')[0]}-is-row :is(.${id.split('-')[0]}-add, [data-map-add])`).getBoundingClientRect(), i = document.querySelector(`.${id.split('-')[0]}-is-img`).getBoundingClientRect(); return { right: Math.round(i.right - a.right), below: Math.round(a.top - i.bottom) }; }, id);
        expect(g.right).toBe(0);
        expect(g.below).toBeGreaterThanOrEqual(0);
        expect(g.below).toBeLessThan(24);
        // Experimental draws its plan's own Add (window.exMapAdd, data-map-add), which saves into its plan (3 Dec 2026)
        const add = page.locator(`.${p.prefix}is-row :is(.${p.prefix}add, [data-map-add])`);
        await add.click();
        await expect(add).toHaveAttribute('aria-pressed', 'true');
        await page.keyboard.press('Escape');
        await expect(page.locator(`[data-${id}-dot="${key}"]`)).toBeFocused();
        // Phase 1 fills it orange (in the plan); Phase 2 makes it a yellow bookmark (on the shortlist, 18 Dec 2026), and its Shortlist
        // switch shows once something is on it
        await expect(page.locator(`[data-${id}-dot="${key}"]`)).toHaveClass(p.prefix === 'ex-' ? /is-pile/ : /is-added/);
        if (p.prefix === 'ex-') await expect(page.locator('[data-ex-wm-layer="pile"]')).toBeVisible();
        // and it is in the pile (17 Dec 2026, Mopo: an idea from anywhere goes to the pile), not on a day: a press again takes it back out
        if (p.prefix === 'ex-') {
          expect(await page.evaluate((k) => window.tpPicker.inPile(k.slice(5)) && !window.tpPicker.state.added.some((x) => x.id === 'i:' + k.slice(5)), key)).toBe(true);
          await page.locator(`[data-${id}-dot="${key}"] i`).click();
          await expect(add).toContainText('On your shortlist');
          await add.click();
          await expect(add).toHaveAttribute('aria-pressed', 'false');
          expect(await page.evaluate((k) => window.tpPicker.inPile(k.slice(5)), key)).toBe(false);
          await expect(page.locator('[data-ex-wm-layer="pile"]')).toBeHidden();   // nothing on the shortlist: the switch goes
        }
      });

      // 3 Dec 2026, after testing: a stadium pin read as an idea pin. Stadiums are rectangles, ideas pills, and the key matches
      test('stadium pins are rectangles and idea pins pills, and the key shows the same marks', async ({ page }) => {
        await open(page);
        await page.locator($('-map')).scrollIntoViewIfNeeded();
        await settled(page);
        const shape = (sel) => page.evaluate((sel) => { const e = document.querySelector(sel), r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { wide: r.width > r.height, pill: parseFloat(cs.borderTopLeftRadius) >= r.height / 2, round: cs.borderTopLeftRadius === '50%' }; }, sel);
        expect(await shape(`#${id}-map .${id}-pin-i`)).toEqual({ wide: true, pill: false, round: false });
        expect(await shape(`#${id}-map .${id}-dot.is-idea i`)).toEqual({ wide: true, pill: true, round: false });
        expect(await shape(`.${id}-key:not(.is-in) .${id}-key-m.is-stadium`)).toEqual({ wide: true, pill: false, round: false });
        expect(await shape(`.${id}-key:not(.is-in) .${id}-key-m.is-idea`)).toEqual({ wide: true, pill: true, round: false });
      });

      // The key under the map (2 Dec 2026) names the marks for the layers on show, and a pin's name opens it as its mark does
      test('the key follows the layers, and a tap on a pin\'s name opens its sheet', async ({ page }) => {
        await open(page);
        await page.locator($('-map')).scrollIntoViewIfNeeded();
        const layer = (k) => page.locator(`[data-${id}-layer="${k}"]`);
        // a pin's name opens it as its mark does: tap the far end of a name that is showing, once the names are placed
        await expect(page.locator(`${$('-map')} .${id}-dots`)).not.toHaveClass(/is-out/);
        const name = page.locator(`.${id}-dot.is-idea:not(.is-away):not(.is-under):not(.no-l) b`).first();
        await expect(name).toBeVisible();
        const box = await name.boundingBox();
        await name.click({ position: { x: box.width - 6, y: box.height / 2 } });
        await expect(page.locator(`#${id}-sh-title`)).toBeFocused();
        await page.keyboard.press('Escape');
        await expect(page.locator(`#${id}-sh-title`)).not.toBeVisible();
        // the key, under the map, names the marks for the layers on show
        const plan = ['In your plan'];
        const items = async () => (await page.locator(`.${id}-key:not(.is-in) .${id}-key-i`).allInnerTexts()).map((s) => s.trim());
        await expect.poll(items).toEqual(['Stadium and its matches', 'Idea', ...plan]);
        const keyBox = await page.locator(`.${id}-key:not(.is-in)`).boundingBox(), mapBox = await page.locator($('-map')).boundingBox();
        expect(keyBox.y).toBeGreaterThanOrEqual(mapBox.y + mapBox.height);
        if (FANS) {
          await layer('fans').click();
          await expect.poll(items).toEqual(['Stadium and its matches', 'Idea', 'Fan zone', 'Pub or club', ...plan]);
        }
        await layer('ideas').click();
        if (FANS) await layer('fans').click();
        await expect.poll(items).toEqual(['Stadium and its matches']);
        // full screen, the same key sits inside the map at its foot, and goes again when the map closes
        await layer('ideas').click();
        const inside = page.locator(`${$('-map')} .${id}-key.is-in`);
        await expect(inside).toBeHidden();
        await page.locator(`${$('-map')} .${id}-full`).click();
        await expect(page.locator($('-map'))).toHaveClass(/is-full/);
        await expect(inside).toBeVisible();
        expect((await inside.locator(`.${id}-key-i`).allInnerTexts()).map((s) => s.trim())).toEqual(await items());
        const k = await inside.boundingBox(), m = await page.locator($('-map')).boundingBox();
        expect(Math.round(m.y + m.height - (k.y + k.height))).toBe(16);   // 16px off the foot, as the switches are off the top
        await page.keyboard.press('Escape');
        await expect(page.locator($('-map'))).not.toHaveClass(/is-full/);
        await expect(inside).toBeHidden();
      });
    }
  });
}
