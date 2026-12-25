// Experimental (public/wireframes/experimental/frame.html), the plan: ideas, Choose a day, the waiting list, the Your plan sheet, its calendar and a second match on a day. Split from experimental.behaviour.spec.js on 2 Dec 2026;
// every test keeps its name. Self-contained: it does not use helpers.js's page set-up, which targets Version 1.
import { settled } from './helpers.js';
import { test, expect, URL, PHONE, toPlan, toPlanWith, setDays, attendNSW } from './experimental-helpers.js';

// The List view is compact (13 Dec 2026): a day opens from its row, and a thing in it from its name
async function openRow(page, d) {
  const h = page.locator(`.rb-row[data-d="${d}"] [data-rbc-day]`);
  if (await h.getAttribute('aria-expanded') !== 'true') await h.click();
  await expect(h).toHaveAttribute('aria-expanded', 'true');
}
// The board (17 Dec 2026) replaced the ideas list, and the pile has its sorter: + puts an idea in the pile, and Sort your ideas
// in Your plan puts it on its best day. Returns its title. Picks from All, the ideas in the list's old order, skipping any
// already in the plan. Leaves Your plan closed
async function addIdea(page) {
  await page.locator('[data-bo-mood="All"]').click();
  const c = page.locator('.v1-bo-c:has([data-bo-plus][aria-pressed="false"])').first();
  const title = (await c.locator('.v1-bo-n').innerText()).trim();
  await c.locator('[data-bo-plus]').click();
  await page.locator('#tp-tl-toggle').click(); await settled(page);
  await page.locator('#v1-bd [data-open="sort"]').click(); await settled(page);
  await expect(page.locator('.v1-so-n')).toHaveText(title);
  await page.locator('[data-so-put]').click(); await settled(page);
  await page.keyboard.press('Escape'); await settled(page);
  await page.keyboard.press('Escape'); await settled(page);
  return title;
}
// Choose a day for an idea (its calendar, which a day's sheet opens too), over the open Your plan. Leaves Your plan open under it
async function chooseDay(page, id) {
  await page.locator('#tp-tl-toggle').click(); await settled(page);
  await page.evaluate((x) => window.tpPicker.openSheet('ideaday:' + x), id); await settled(page);
  await expect(page.locator('.tp-pm-pick')).toBeVisible();
}
// A day's sheet is headed by its date since 12 Dec 2026 ("Sat 9 Oct", or "Mon 4 to Fri 8 Oct" for a run of days), not Your day
const DAY_HEAD = /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+/;

test.describe('Phase 2: ideas, Choose a day and the waiting list', () => {
  test.use({ viewport: PHONE });

  // 11 Dec 2026, asked for: Add on an idea's own sheet shows a small toast with Go to the day; since round 2 (14 Dec 2026) it
  // says the sentence too, naming the day
  test('an idea\u2019s sheet: Add shows a toast saying where it went, with Go to the day, which opens the plan on that day', async ({ page }) => {
    await toPlan(page);
    // Opened anywhere but the board (from the board its button adds to the pile since 17 Dec 2026): here over Your plan
    await page.locator('#tp-tl-toggle').click(); await settled(page);
    await page.evaluate(() => window.tpPicker.openSheet('idea:i:syd-opera-house@' + window.tpPicker.stayGrid().a)); await settled(page);
    await expect(page.locator('#tp-pm-kind')).toHaveText('Idea for a free day');
    await page.locator('[data-pm-add]').click();
    const toast = page.locator('.tp-toast');
    await expect(toast.locator('.tp-toast-act')).toHaveText('Go to the day');
    await expect(toast.locator('.tp-toast-txt')).toHaveText(/ added to (Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ /);
    await toast.locator('.tp-toast-act').click();
    await settled(page);
    await expect(page.locator('#tp-tl')).toHaveClass(/is-open/);
    await expect(page.locator('#tp-pm h2').first()).toHaveText(DAY_HEAD);   // over the plan, the day's own sheet
  });

  // 11 Dec 2026, asked for: Move from a short sheet rises to the sheet's full height, with Move here on its bottom edge
  test('Move from an item\u2019s sheet opens at full height, with its foot on the bottom edge', async ({ page }) => {
    await toPlan(page);
    await addIdea(page);
    const id = await page.evaluate(() => window.tpPicker.state.added.find((x) => x.id.startsWith('i:')).id);
    await page.locator('#tp-tl-toggle').click(); await settled(page);
    await page.evaluate((i) => window.tpPicker.openSheet('item:' + i), id);   // stacked over Your plan, as from a day in it
    await expect(page.locator('#tp-pm-kind')).toHaveText('On your plan');
    await page.locator('#tp-pm [data-open^="move:"]').click();
    await expect(page.locator('#tp-pm-kind')).toHaveText('Move');
    await settled(page);
    const m = await page.evaluate(() => {
      const pm = document.getElementById('tp-pm'), f = pm.querySelector('.v1-pc-foot'), ph = pm.offsetParent;
      return { h: pm.offsetHeight / ph.clientHeight, gap: pm.getBoundingClientRect().bottom - f.getBoundingClientRect().bottom };
    });
    expect(m.h).toBeGreaterThan(0.86);
    expect(Math.abs(m.gap)).toBeLessThan(1);
  });

  // 12 Dec 2026, asked for: Choose a day offers Night as well as Morning and Daytime
  // 17 Dec 2026 (Mopo, day fullness): Morning, Daytime and Night left the screens. Each day shows a glass of how full it is,
  // and a tap picks the day: there is no part of the day to choose
  test('Choose a day: each day shows how full it is, and a tap picks the day with no part to choose', async ({ page }) => {
    await toPlan(page);
    const id = 'i:syd-rocks-barangaroo';   // a half day
    await chooseDay(page, id.slice(2));
    await settled(page);
    await expect(page.locator('#tp-pm-kind')).toHaveText('Choose a day');
    const sheet = page.locator('#tp-pm');
    await expect(sheet.locator('.v1-pc-p')).toHaveText('Half day.');
    await expect(sheet).not.toContainText(/morning|daytime|night/i);
    expect(await sheet.locator('.v1-pc-d .v1-gl').count()).toBeGreaterThan(3);
    const day = sheet.locator('.v1-pc-d.is-free:not([disabled])').nth(1);
    await expect(day).toHaveAttribute('aria-label', /, room for (a full day|half a day)/);
    await day.click();
    await expect(sheet.locator('[data-pc-blk]')).toHaveCount(0);
    await expect(sheet.locator('#v1-pc-sum')).toHaveText(/^Goes on (Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d+ \w+(, before kick-off)?$/);
    await sheet.locator('[data-pc-ok]').click();
    await settled(page);
    expect(await page.evaluate((i) => !!window.tpPicker.state.added.find((x) => x.id === i), id)).toBe(true);
  });

  // 17 Dec 2026 (Mopo): the board. Moods filter it, + puts an idea in the pile (a row at the top of Your plan) and says so with a
  // toast, as the pile is out of view; pressed again it comes out. An event's + puts it on its day
  test('the board: moods filter it, + adds to the pile and takes it out again, and an event goes on its day', async ({ page }) => {
    await toPlan(page);
    const chips = page.locator('[data-bo-mood]');
    await expect(chips).toHaveText(['All', 'Must see', 'Events', 'Food and drink', 'Harbour and beaches', 'Pubs and late nights', 'Out of the city', 'Around the stadium']);
    await expect(chips.first()).toHaveAttribute('aria-pressed', 'true');   // the board opens on All (18 Dec 2026)
    const n = await page.locator('.v1-bo-c').count();
    await page.locator('[data-bo-mood="Food and drink"]').click();
    await expect(page.locator('[data-bo-mood="Food and drink"]')).toBeFocused();
    await expect(page.locator('[data-bo="syd-food-brunch"]')).toHaveCount(1);
    expect(await page.locator('.v1-bo-c').count()).toBeLessThan(n);
    await page.locator('[data-bo-mood="All"]').click();
    await expect(page.locator('[data-bo-mood="All"]')).toBeFocused();
    expect(await page.locator('.v1-bo-c').count()).toBe(n);
    const plus = page.locator('[data-bo-plus]').first(), id = await plus.getAttribute('data-bo-plus');
    await plus.click();
    await expect(page.locator(`[data-bo-plus="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(`[data-bo-plus="${id}"]`)).toBeFocused();
    await expect(page.locator('.tp-toast .tp-toast-txt')).toHaveText(/ added to your shortlist\.$/);
    await expect(page.locator('.tp-toast .tp-toast-act')).toHaveText('Open your plan');
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('exp:tp-liked-v1') || localStorage.getItem('tp-liked-v1') || '[]'))).toContain(id);
    expect(await page.evaluate(() => window.tpPicker.state.added.filter((x) => x.id.startsWith('i:')).length)).toBe(0);   // nothing on a day
    await page.locator('.tp-toast .tp-toast-act').click();
    await settled(page);
    await expect(page.locator('#tp-tl')).toHaveClass(/is-open/);
    await expect(page.locator('#v1-pile-h')).toHaveText('1 idea on your shortlist to sort');
    await expect(page.locator('#v1-bd .v1-pile-go')).toBeFocused();
    await page.keyboard.press('Escape'); await settled(page);
    await page.locator(`[data-bo-plus="${id}"]`).click();
    await expect(page.locator(`[data-bo-plus="${id}"]`)).toHaveAttribute('aria-pressed', 'false');
    // Events (18 Dec 2026, Mopo): one on a single day of theirs goes on it; one on several goes on the shortlist
    await page.locator('[data-bo-mood="Events"]').click();
    await page.locator('[data-bo-ev="ev-harbour-jazz"]').click();
    await expect(page.locator('.tp-toast .tp-toast-txt')).toHaveText('Jazz on the harbour added to your plan, Fri 15 Oct.');
    expect(await page.evaluate(() => window.tpPicker.state.added.find((x) => x.id === 'e:ev-harbour-jazz').day)).toBe('Fri 15 Oct');
    await expect(page.locator('[data-bo-ev="ev-harbour-jazz"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-bo-ev="ev-harbour-jazz"]')).toBeFocused();
    await page.locator('[data-bo-ev="ev-art-after-hours"]').click();   // Wednesdays: 13 and 20 Oct
    await expect(page.locator('.tp-toast .tp-toast-txt')).toHaveText('Art After Hours added to your shortlist.');
    expect(await page.evaluate(() => window.tpPicker.state.added.some((x) => x.id === 'e:ev-art-after-hours'))).toBe(false);
    await expect(page.locator('[data-bo-ev="ev-art-after-hours"]')).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.scrollingElement.scrollWidth)).toBe(390);
  });

  // 18 Dec 2026 (Mopo): the moods stick under the header bar while the board is in view. A mood picked while they are stuck
  // starts its ideas from the top, just under the moods, which stay where they are
  test('the board: the moods stick under the header, and a mood picked there starts from the top', async ({ page }) => {
    await toPlan(page);
    const body = page.locator('.tp-body:visible').first(), chips = page.locator('.v1-bo-chips');
    const top = async (loc) => (await loc.boundingBox()).y;
    await body.hover();
    await page.mouse.wheel(0, 1600); await settled(page);
    await expect(chips).toHaveClass(/is-stuck/);
    const bar = await page.evaluate(() => parseFloat(getComputedStyle(document.getElementById('tp-phone')).getPropertyValue('--bar-shown')) || 0);
    expect(Math.abs(await top(chips) - bar)).toBeLessThanOrEqual(1);
    await page.locator('[data-bo-mood="Food and drink"]').click(); await settled(page);
    await expect(chips).toHaveClass(/is-stuck/);
    const chipsBox = await chips.boundingBox(), first = await page.locator('.v1-bo-c').first().boundingBox();
    expect(first.y - (chipsBox.y + chipsBox.height)).toBeGreaterThanOrEqual(0);
    expect(first.y - (chipsBox.y + chipsBox.height)).toBeLessThanOrEqual(12);   // the first idea sits just under the moods
    await page.mouse.wheel(0, -4000); await settled(page);
    await expect(chips).not.toHaveClass(/is-stuck/);
  });

  // 17 Dec 2026 (Mopo spotted it): an event on a day takes the part of the day its hours fall in, so the day no longer says it
  // is empty or has room for a full day, its box on the bar fills, and the event is listed once
  test('an event on a day counts: the day says the room left, its box fills, and the event shows once', async ({ page }) => {
    await toPlan(page);
    await page.locator('[data-bo-mood="Events"]').click();
    await page.locator('[data-bo-ev="ev-harbour-jazz"]').click();   // 6pm to 10pm, Fri 15 Oct
    await settled(page);
    expect(await page.evaluate(() => window.tpPicker.dayFill(14).u)).toBeGreaterThan(0);   // Fri 15 Oct is day 14
    await page.getByRole('button', { name: /Organise and share/ }).first().click();
    await settled(page);
    await page.locator('.v1-pc-d[data-z="14"]:visible').click();
    await settled(page);
    const sheet = page.getByRole('dialog', { name: /Fri 15 Oct/ }).last();
    await expect(sheet.getByRole('button', { name: 'Jazz on the harbour', exact: true })).toHaveCount(1);
    await expect(sheet.locator('.v1-bd-free')).toHaveText('Room for half a day or more');
    await expect(sheet.getByText('Nothing planned yet')).toHaveCount(0);
    // 18 Dec 2026 (Mopo): an event on one day of the stay can't change day
    await expect(sheet.locator('[data-open="move:e:ev-harbour-jazz"]')).toHaveCount(0);
  });

  // 18 Dec 2026 (Mopo): events follow every date pattern ATDW gives (one date, a run of days, a season, weekly, set sessions);
  // one on more than one day of the stay can change day, to its own dates only, and keeps its id
  test('events: the board says each date pattern, and a multi-day event changes day to its own dates only', async ({ page }) => {
    await toPlan(page);   // 13 to 20 Oct
    await page.locator('[data-bo-mood="Events"]').click();
    const when = (id) => page.locator('.v1-bo-e', { has: page.locator(`[data-bo-ev="${id}"]`) }).locator('.v1-bo-m');
    await expect(when('ev-harbour-jazz')).toHaveText(/^Fri 15 Oct · /);
    await expect(when('ev-parramatta-lanes')).toHaveText(/^Thu 14 Oct to Sat 16 Oct · /);
    await expect(when('ev-art-after-hours')).toHaveText(/^Wednesdays · /);
    await expect(when('ev-rocks-markets')).toHaveText(/^Weekends · /);
    await expect(when('ev-domain-cinema')).toHaveText(/^Thursdays to Sundays, 7 Oct to 7 Nov · /);
    await expect(when('ev-opera-choir')).toHaveText(/^Sun 10, Sun 17 and Tue 19 Oct · /);
    // The tile: one date in their days says it, more than one says how many (18 Dec 2026, Mopo)
    const tile = (id) => page.locator('.v1-bo-e', { has: page.locator(`[data-bo-ev="${id}"]`) }).locator('.v1-bo-ed');
    await expect(tile('ev-harbour-jazz')).toHaveText(/Fri\s*15\s*Oct/i);
    await expect(tile('ev-parramatta-lanes')).toHaveText(/On\s*3\s*dates/i);
    await expect(tile('ev-opera-choir')).toHaveText(/On\s*2\s*dates/i);   // Sun 10 is before their days
    // On several of their days, + puts it on the shortlist (18 Dec 2026, Mopo), and sorting offers only its own dates
    await page.locator('[data-bo-ev="ev-parramatta-lanes"]').click();
    await settled(page);
    await expect(page.locator('.tp-toast .tp-toast-txt')).toHaveText('Parramatta Lanes added to your shortlist.');
    await expect(when('ev-parramatta-lanes')).toHaveText(/^Thu 14 Oct to Sat 16 Oct · 5pm to 10pm\s*On your shortlist$/);
    await page.locator('.tp-toast .tp-toast-act').click();
    await settled(page);
    await page.locator('#v1-bd .v1-pile-go').click();
    await settled(page);
    const deck = page.locator('.tp-pm-sort');
    await expect(deck.locator('.v1-so-n')).toHaveText('Parramatta Lanes');
    await expect(deck.locator('.v1-so-fh')).toHaveText('Best fit: Thu 14 Oct');
    expect(await deck.locator('[data-so-day]:not([disabled])').evaluateAll((es) => es.map((e) => e.dataset.soDay))).toEqual(['13', '14', '15']);
    await deck.locator('[data-so-day="14"]').click();
    await deck.locator('[data-so-put]').click();
    await settled(page);
    expect(await page.evaluate(() => window.tpPicker.state.added.find((x) => x.id === 'e:ev-parramatta-lanes').day)).toBe('Fri 15 Oct');
    await page.keyboard.press('Escape'); await settled(page);
    await page.keyboard.press('Escape'); await settled(page);
    // Added, it keeps its dates and times, and says which date is on the plan (18 Dec 2026, Mopo)
    await expect(when('ev-parramatta-lanes')).toHaveText(/^Thu 14 Oct to Sat 16 Oct · 5pm to 10pm\s*On your plan, Fri 15 Oct$/);
    await expect(tile('ev-parramatta-lanes')).toHaveText(/Fri\s*15\s*Oct/i);
    await expect(tile('ev-parramatta-lanes')).toHaveClass(/is-plan/);
    await page.getByRole('button', { name: /Organise and share/ }).first().click();
    await settled(page);
    await page.locator('.v1-pc-d[data-z="14"]:visible').click();   // Fri 15 Oct
    await settled(page);
    await page.locator('[data-open="move:e:ev-parramatta-lanes"]:visible').click();
    await settled(page);
    expect(await page.locator('[data-mv-day]:not([disabled])').evaluateAll((es) => es.map((e) => e.dataset.mvDay))).toEqual(['13', '15']);
    await page.locator('[data-mv-day="15"]').click();
    await page.locator('[data-mv-ok]').click();
    await settled(page);
    expect(await page.evaluate(() => window.tpPicker.state.added.find((x) => x.id === 'e:ev-parramatta-lanes').day)).toBe('Sat 16 Oct');
  });

  // 17 Dec 2026 (Mopo: the stepper was confusing, and there was no day trip): how long a two-days-or-more idea runs is one choice
  // of Day trip, 1 night or 2 nights in Choose a day, and it is added for that long
  test('Choose a day: a two-days-or-more idea is a day trip, 1 night or 2 nights, and is added for that long', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Thu 7 Oct', 'Sun 31 Oct');
    await chooseDay(page, 'syd-blue-mountains');
    const sheet = page.locator('.tp-pm-pick');
    await expect(sheet).toBeVisible();
    const len = (n) => sheet.locator(`[data-pc-len="${n}"]`);
    await expect(sheet.locator('.v1-len-b')).toHaveText(['Day trip', '1 night', '2 nights']);
    await expect(len(2)).toHaveAttribute('aria-pressed', 'true');   // 1 night to start: these places are 1.5 hours or more away
    await expect(sheet.locator('.v1-pc-d.is-sel')).toHaveCount(2);
    await len(3).click();
    await expect(len(3)).toHaveAttribute('aria-pressed', 'true');
    await expect(sheet.locator('.v1-pc-p')).toContainText('It takes three free days in a row.');
    await expect(sheet.locator('.v1-pc-d.is-sel')).toHaveCount(3);
    await sheet.locator('[data-pc-day="24"]').click();        // Mon 25 Oct: the days follow the start
    await expect(page.locator('#v1-pc-sum')).toHaveText('Goes on Mon 25 to Wed 27 Oct');
    await len(1).click();
    await expect(page.locator('#v1-pc-sum')).toHaveText('Goes on Mon 25 Oct');
    await expect(sheet.locator('.v1-pc-d.is-sel')).toHaveCount(1);
    await expect(page.locator('[data-pc-ok]')).toHaveText('Add on this day');
    await len(2).click();
    await expect(page.locator('#v1-pc-sum')).toHaveText('Goes on Mon 25 and Tue 26 Oct');
    await len(3).click();
    await page.locator('[data-pc-ok]').click();
    await expect(sheet).toBeHidden();
    const it = await page.evaluate(() => window.tpPicker.state.added.filter((x) => x.id === 'i:syd-blue-mountains')[0]);
    expect(it.when).toBe('Mon 25 to Wed 27 Oct');
    expect([...new Set(it.slots.map((x) => x.d))]).toEqual([24, 25, 26]);
  });

  // 9 Dec 2026, asked for: an idea in the day's sheet shows its picture, Move to… and Remove without a tap on its name; the
  // name opens the idea's details; Remove brings back the ideas that fit the day
  test('the day sheet: an added idea has its picture and its actions in view, its name opens its details, and Remove brings the ideas back', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Thu 7 Oct', 'Sun 31 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#pc .v1-pc-d[data-z="11"]').click();
    const pd = page.locator('.pd');
    await expect(pd.locator('[data-pd-add]').first()).toBeVisible();
    const offered = await pd.locator('[data-pd-add]').evaluateAll((bs) => bs.map((b) => b.dataset.pdAdd));
    await pd.locator('[data-pd-add]').first().click();
    const row = pd.locator('.v1-bd-b.has-img');
    await expect(row.locator('.v1-bd-img')).toBeVisible();
    // Change day is in view on the card (14 Dec 2026, round 2 testing); the other times and Remove are in one quiet menu (12 Dec
    // 2026, a gestalt review). It opens with focus on its first item, Escape closes it and focus goes back to the button, as does a tap outside
    await expect(row.locator('.rb-act[data-open^="move:"]')).toBeVisible();
    await expect(row.locator('[role="menuitem"][data-open^="move:"]')).toHaveCount(0);
    const more = row.locator('[data-bd-more]');
    await expect(row.locator('[data-bd-rm]')).toBeHidden();
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(row.locator('[role="menuitem"][data-bd-rm]')).toBeVisible();
    await expect(row.locator('[role="menuitem"]').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(row.locator('[role="menu"]')).toBeHidden();
    await expect(more).toBeFocused();
    await expect(page.locator('#tp-pm-kind')).toHaveText(DAY_HEAD);     // Escape closed the menu, not the day
    await more.click();
    await pd.locator('.pd-k, .v1-bd-l').first().click();
    await expect(row.locator('[role="menu"]')).toBeHidden();
    await expect(row.locator('[data-bd-det]')).toHaveCount(0);        // the name no longer hides the actions
    await row.locator('.rb-nm').click();                                // a drill-down to the idea's own details
    await expect(page.locator('#tp-pm-kind')).toHaveText('Idea for a free day');
    await page.keyboard.press('Escape');                                // back one step, to the day
    await expect(page.locator('#tp-pm-kind')).toHaveText(DAY_HEAD);
    await settled(page);                                                // the level sliding out is gone
    await expect(pd.locator('.v1-bd-b.has-img [data-bd-rm]')).toHaveCount(1);
    await pd.locator('.v1-bd-b.has-img [data-bd-more]').click();
    await pd.locator('[data-bd-rm]').click();
    await expect(pd.locator('.v1-bd-b.has-img')).toHaveCount(0);
    expect(await pd.locator('[data-pd-add]').evaluateAll((bs) => bs.map((b) => b.dataset.pdAdd))).toEqual(offered);
  });

  // 11 Dec 2026, asked for: Move opens a calendar of the days it can go on, in place of a row of day pills
  test('Move: a calendar drills down from the day, Move here moves it and opens the day it went to, where it can be moved within the day', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Thu 7 Oct', 'Sun 31 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#pc .v1-pc-d[data-z="11"]').click();
    const pd = page.locator('.pd');
    await pd.locator('[data-pd-add]').first().click();
    const mv = pd.locator('.v1-bd-b.has-img .rb-act[data-open^="move:"]');
    const name = await pd.locator('.v1-bd-b.has-img .rb-nm').first().innerText();
    await expect(mv.first()).toHaveText(/^Change day/);
    await mv.first().click();
    await settled(page);
    await expect(page.locator('#tp-pm-kind')).toHaveText('Move');
    await expect(page.locator('.tp-pm-move .v1-pc-h')).toHaveText(name);
    await expect(page.locator('.tp-pm-move .v1-pc-d.is-now')).not.toHaveCount(0);   // where it is now
    await expect(page.locator('[data-mv-ok]')).toBeDisabled();
    const to = page.locator('[data-mv-day]:not([disabled]):not(.is-now)').last();
    const d = await to.getAttribute('data-mv-day');
    await to.click();
    await expect(page.locator('[data-mv-day="' + d + '"]')).toHaveClass(/is-sel/);
    await expect(page.locator('.v1-pc-sum')).toContainText('Moves to');
    await expect(page.locator('[data-mv-blk]')).toHaveCount(0);                     // no Morning or Daytime question (12 Dec 2026)
    await page.locator('[data-mv-ok]').click();
    await settled(page);
    expect(await page.evaluate((n) => window.tpPicker.state.added.filter((x) => x.title === n).map((x) => x.slots[0].d)[0], name)).toBe(+d);
    // 12 Dec 2026, asked for: Move here opens the day it went to, with the idea there and nothing else to tap; no toast,
    // as the change shows where they are
    await expect(page.locator('#tp-pm-kind')).toHaveText(DAY_HEAD);
    await expect(pd.locator('.v1-bd-b.has-img .rb-nm', { hasText: name })).toBeVisible();
    await expect(page.locator('#pc .v1-pc-d[data-z="' + d + '"]')).toHaveClass(/is-sel/);
    await expect(page.locator('.tp-toast').filter({ hasText: name + ' moved to' })).toHaveCount(0);
    const it = await page.evaluate((n) => { const x = window.tpPicker.state.added.filter((q) => q.title === n)[0]; return { need: x.need, b: x.slots[0].b }; }, name);
    // A day's parts are not named or offered since 17 Dec 2026 (day fullness): in a one-day sheet there is nowhere else to drag it
    expect(it.need).toBeTruthy();
    await expect(pd.locator('.v1-bd-l')).toHaveCount(0);
    await expect(pd.locator('[data-bd-to]')).toHaveCount(0);
  });

  // 17 Dec 2026 (Mopo, day fullness): a day's sheet names no parts. What is on it is listed, its free time is one line saying how
  // much room is left beside a glass, and an idea has no other part of its own day to go to. A tap on its name opens it
  test('the day sheet: no Morning, Daytime or Night; the free time is one Room for line with a glass, and a name opens its idea', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:syd-newtown', kind: 'place', idea: 'half', title: 'Newtown and King Street', kindLabel: 'Half day', day: 'Thu 14 Oct', slots: [{ d: 13, b: 'am' }], when: 'Thu 14 Oct', need: 'half', dur: 'Half day' }));
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    expect(await page.locator('.v1-tl-blocks .v1-tl-b').count()).toBe(8);
    await page.locator('#pc .v1-pc-d[data-z="13"]').click();
    await settled(page);
    const pd = page.locator('.pd');
    await expect(pd.locator('.v1-bd-l')).toHaveCount(0);
    await expect(pd).not.toContainText(/Morning|Daytime|Night/);
    await expect(pd.locator('.v1-bd-free')).toHaveCount(1);
    await expect(pd.locator('.v1-bd-free')).toHaveText('Room for half a day');
    await expect(pd.locator('.v1-bd-free .v1-gl')).toHaveCount(1);
    await expect(pd.locator('.v1-bd-b.is-drag, [data-bd-to]')).toHaveCount(0);
    await pd.locator('.v1-bd-b.is-used .rb-nm').click();
    await settled(page);
    await expect(page.locator('#tp-pm-kind')).not.toHaveText('Thu 14 Oct');   // a tap drills into its details
  });

  // 12 Dec 2026, asked for: in a run of days, an idea drags to another date there; a two-day idea moves as one, and Move to
  // names the dates without a drag
  test('the day sheet over a run of days: a two-day idea drags to another date, and Move to takes a half day to another date', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="16"]').click();
    await settled(page);
    await expect(page.locator('#tp-pm-kind')).toHaveText('Sun 17 to Wed 20 Oct');
    await page.locator('[data-pd-add="syd-southern-highlands"]').click();
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:syd-newtown', kind: 'place', idea: 'half', title: 'Newtown and King Street', kindLabel: 'Half day', day: 'Wed 20 Oct', slots: [{ d: 19, b: 'am' }], when: 'Wed 20 Oct morning', need: 'half', dur: 'Half day' }));
    await settled(page);
    await expect(page.locator('#tp-pm-kind')).toHaveText('Sun 17 to Wed 20 Oct');   // the sheet stays on the run
    const pd = page.locator('.pd'), sh = pd.locator('.v1-bd-b[data-bd-drag="i:syd-southern-highlands"]');
    await expect(sh).toHaveCount(2);                                                  // Day 1 of 2 and Day 2 of 2
    await expect(sh.first().locator('[data-bd-to]')).toHaveText(['Move to Mon 18 and Tue 19 Oct']);
    // Day 1's handle onto Mon 18: it takes Mon 18 and Tue 19
    await sh.first().locator('[data-bd-hdl]').scrollIntoViewIfNeeded();
    const a = await sh.first().locator('[data-bd-hdl]').boundingBox(), zone = pd.locator('.v1-bd-b[data-bd-part="17am"]');
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await page.mouse.down();
    for (let i = 1; i <= 10; i++) { const z = await zone.boundingBox(); await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + (z.y + z.height / 2 - a.y - a.height / 2) * i / 10); await page.waitForTimeout(25); }
    await expect(sh.first()).toHaveClass(/is-moving/);
    await expect(sh.nth(1)).toHaveClass(/is-moving/);                                // both its days fade
    // what it would take: Mon 18 (its own Day 2 now, one joined part) and Tue 19's Morning and Daytime
    expect(await pd.locator('.v1-bd-b.is-over').evaluateAll((ls) => ls.map((l) => l.dataset.bdPart))).toEqual(['17am', '18am', '18pm']);
    await page.mouse.up();
    await settled(page);
    const slots = (id) => page.evaluate((i) => window.tpPicker.state.added.find((x) => x.id === i).slots, id);
    expect(await slots('i:syd-southern-highlands')).toEqual([{ d: 17, b: 'am' }, { d: 17, b: 'pm' }, { d: 18, b: 'am' }, { d: 18, b: 'pm' }]);
    // Move to, without a drag: the half day to Sun 17, its first free part there
    const nt = pd.locator('.v1-bd-b[data-bd-drag="i:syd-newtown"]');
    await expect(nt.locator('[data-bd-to]')).toHaveText(['Move to Sun 17', 'Move to Mon 18', 'Move to Tue 19']);   // Mon and Tue: their nights
    await nt.locator('[data-bd-more]').click();
    await nt.locator('[data-bd-to]').first().click();
    await settled(page);
    expect(await slots('i:syd-newtown')).toEqual([{ d: 16, b: 'am' }]);
    await expect(page.locator('#tp-pm-kind')).toHaveText('Sun 17 to Wed 20 Oct');
  });

  // 10 Dec 2026, asked for: adding an idea no longer hides the others. Those that still fit keep Add under their own
  // heading; on a full day the rest stay, quieter, and Choose a day puts one on another day, with a toast saying where
  test('the day sheet: after an add the other ideas stay, as still fitting or for another day', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Thu 7 Oct', 'Sun 31 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#pc .v1-pc-d[data-z]').first().click();         // the arrival day: only its afternoon is free
    const pd = page.locator('.pd');
    await pd.locator('[data-pd-add]').first().click();
    // 12 Dec 2026: its Night is still free, so only Night ideas still fit; one of them fills it
    await expect(pd.locator('.pd-ideas:not(.pd-other) li')).toHaveCount(6);
    await expect(pd.locator('.pd-ideas:not(.pd-other) li', { hasText: /Quick, evenings only ·/ })).toHaveCount(6);
    await pd.locator('.pd-ideas:not(.pd-other) [data-pd-add]').first().click();
    await expect(pd.locator('#pd-ideas-h')).toHaveCount(0);              // the day is full: nothing left to Add
    await expect(pd.locator('#pd-other-h')).toHaveText('For another day');
    await expect(pd.locator('.pd-other [data-pd-add]')).toHaveCount(0);
    const name = await pd.locator('.pd-other .v1-ir-t').first().innerText();
    await pd.locator('.pd-other .pd-o-b').first().click();              // a drill-down to Choose a day
    await expect(page.locator('#tp-pm-kind')).toHaveText('Choose a day');
    await page.locator('[data-pc-ok]').click();
    await expect(page.locator('#tp-pm-kind')).toHaveText(DAY_HEAD);
    await expect(page.locator('.tp-toast .tp-toast-act')).toHaveText('Go to the day');
    await settled(page);
    await expect(pd.locator('.pd-other .v1-ir-t', { hasText: name })).toHaveCount(0);
    await pd.locator('[data-pd-go="1"]').click();                       // the next day now holds it, with half the day free
    await settled(page);
    await expect(page.locator('.pd #pd-ideas-h')).toHaveText('You still have time for');
    await expect(page.locator('.pd .pd-ideas:not(.pd-other) [data-pd-add]').first()).toBeVisible();
    await expect(page.locator('.pd .v1-bd-add')).toHaveCount(0);        // the block has no Show more ideas of its own here
  });

  test('the day opens a calendar; picking a day and Add on this day adds the idea on that day', async ({ page }) => {
    await toPlan(page);
    await chooseDay(page, 'syd-rocks-barangaroo');
    const sheet = page.locator('.tp-pm-pick');
    await expect(sheet).toBeVisible();
    // Free days are solid, a match day carries the match mark, nothing is a long list of repeated labels
    await expect(sheet.locator('.v1-pc-d.is-free').first()).toBeVisible();
    await sheet.locator('.v1-pc-d.is-free').nth(2).click();
    await expect(page.locator('#v1-pc-sum')).toContainText('Goes on');
    // The button says what it does and does it (9 Dec 2026, from testing: Use this day only changed the suggestion)
    await expect(page.locator('[data-pc-ok]')).toHaveText('Add on this day');
    await page.locator('[data-pc-ok]').click();
    await expect(sheet).toBeHidden();
    const added = await page.evaluate(() => window.tpPicker.state.added.filter((x) => x.id.startsWith('i:')));
    expect(added.map((x) => x.day)).toEqual(['Fri 15 Oct']);
    await page.keyboard.press('Escape'); await settled(page);   // closes Your plan
    await expect(page.locator('#tp-tl')).not.toHaveClass(/is-open/);
    await expect(page.locator('[data-bo="syd-rocks-barangaroo"] .v1-bo-plus.is-in')).toHaveCount(1);   // the board shows it is in the plan
  });

  test('a busy day is added as an option: it takes no block', async ({ page }) => {
    await toPlan(page);
    // Half-day ideas only: a Night idea (12 Dec 2026) would take the Night instead
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:test-pm', kind: 'place', idea: 'half', title: 'An afternoon out', kindLabel: 'Half day', day: 'Wed 13 Oct', slots: [{ d: 12, b: 'pm' }], when: 'Wed 13 Oct afternoon', need: 'half', dur: 'Half day' }));   // Wed afternoon is now used
    // and Wed night too (12 Dec 2026: Night counts as room in Choose a day, so a busy day needs all three taken)
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:test-night', kind: 'place', idea: 'half', title: 'A night out', kindLabel: 'Half day', day: 'Wed 13 Oct', slots: [{ d: 12, b: 'ev' }], when: 'Wed 13 Oct night', need: 'half', dur: 'Half day' }));
    await chooseDay(page, 'syd-rocks-barangaroo');
    await page.locator('.v1-pc-d.is-opt').first().click();
    await expect(page.locator('#v1-pc-sum')).toContainText('as an option');
    const used = () => page.evaluate(() => window.tpPicker.stayGrid().rows.reduce((n, r) => n + (r.am.s === 'used') + (r.pm.s === 'used'), 0));
    expect(await used()).toBe(1);
    await page.locator('[data-pc-ok]').click();
    expect(await used()).toBe(1);   // still one block used
    await expect(page.locator('#tp-tl-toggle')).toContainText(/Your plan is \d+% full/);
    await expect(page.locator('#tp-tl-badge')).toHaveCount(0);
  });

  // 17 Dec 2026 (Mopo, pile with a best fit): the pile is one row at the top of Your plan; Sort now opens Sort your ideas over the
  // plan, one card at a time with the day it fits best and why. A day in the calendar of their days picks another (again, its next free part), Put adds
  // it and the next card comes in, Later sends it to the back, Remove takes it out of the pile, and the last leaves All sorted
  test('P41: cancel, clear an itinerary, undo and start over', async ({ page }) => {
    await toPlan(page);
    await page.locator('[data-bo-mood="All"]').click();
    await page.locator('[data-bo-plus="syd-byron-bay"]').first().click();
    await page.locator('#tp-tl-toggle').click();
    const read = () => page.evaluate(() => {
      const { picked, trip, added } = window.tpPicker.state;
      return [picked, trip, added.map(x => x.title), window.v1Deck.piled()];
    });
    const original = await read();
    expect(original).toEqual([['Wales'], expect.objectContaining({ base: 'Sydney CBD' }), ['England v Wales'], 1]);
    const reset = page.getByRole('button', { name: 'Reset plan', exact: true });
    const dialog = page.locator('#tp-cc');
    const cancel = dialog.getByRole('button', { name: 'Cancel' });
    await reset.click();
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(reset).toBeFocused();
    await reset.click();
    await cancel.click();
    expect(await read()).toEqual(original);
    await reset.click();
    await dialog.getByRole('button', { name: 'Clear my itinerary' }).click();
    expect(await read()).toEqual([original[0], original[1], [], 1]);
    await page.locator('#tp-tl-undo').click();
    expect(await read()).toEqual(original);
    await reset.click();
    await dialog.getByRole('button', { name: 'Start over' }).click();
    await expect(page.locator('#tp-fc-h')).toBeFocused();
    expect(await read()).toEqual([[], null, [], 0]);
    await page.goto('/wireframes/experimental/frame.html?phone&view=plan');
    await expect(page.locator('#tp-fc-h')).toBeVisible();
    expect(await read()).toEqual([[], null, [], 0]);
  });

  test('P41: a plan with no additions can still be restarted', async ({ page }) => {
    await toPlan(page);
    await page.evaluate(() => window.tpPicker.state.added.slice().forEach(x => window.tpPicker.removeItem(x.id)));
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#tp-tl-clear').click();
    await expect(page.locator('#tp-cc-go')).toBeHidden();
    await expect(page.locator('#tp-cc-all')).toBeVisible();
    await page.locator('#tp-cc .cn-close').click();
    await expect(page.locator('#tp-tl-clear')).toBeFocused();
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['Wales']);
  });

  test('P85: reload keeps a mid-sort plan and viewer Reset clears Phase 2 alone', async ({ page }) => {
    await toPlan(page);
    await page.locator('[data-bo-mood="All"]').click();
    await page.locator('[data-bo-plus="syd-byron-bay"]').first().click();
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#v1-bd [data-open="sort"]').click();
    await expect(page.locator('.v1-so-n')).toContainText('Byron');
    await page.evaluate(() => localStorage.setItem('tp-away-v1', '[13]'));
    // The reviewer rail is available in a wide viewer with the phone preview selected.
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/wireframes/prototype-pick-your-team.html?phase=2&review=phone');
    await page.evaluate(() => localStorage.setItem('v2:tp-pick-v1', JSON.stringify({ picked: ['Japan'] })));
    const read = () => page.evaluate(() => {
      const get = key => JSON.parse(localStorage.getItem('exp:flow-c:' + key) || 'null');
      const plan = get('tp-pick-v1');
      return [plan.picked, plan.added.map(x => x.title), get('tp-liked-v1') || [], get('tp-away-v1') || [],
        JSON.parse(localStorage.getItem('v2:tp-pick-v1')).picked];
    });
    await page.reload();
    const phone = page.frameLocator('#sh-f3');
    await expect(phone.locator('#v1-p-team')).toBeAttached();
    expect(await read()).toEqual([['Wales'], ['England v Wales'], ['syd-byron-bay'], [13], ['Japan']]);
    await page.locator('#sh-rail-reset').click();
    const cleared = [[], [], [], [], ['Japan']];
    await expect.poll(read).toEqual(cleared);
    await page.reload();
    await expect(phone.locator('#v1-p-team')).toBeAttached();
    expect(await read()).toEqual(cleared);
  });

  test('the pile is a row at the top of Your plan, and Sort your ideas puts each on a day', async ({ page }) => {
    await toPlan(page);
    await page.evaluate(() => ['tp-liked-v1', 'exp:tp-liked-v1', 'exp:flow-c:tp-liked-v1'].forEach((k) => localStorage.setItem(k, JSON.stringify(['syd-opera-house', 'syd-bondi-coogee', 'syd-night-rocks-pubs']))));
    await page.goto('/wireframes/experimental/frame.html?phone');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await expect(page.locator('[data-bo-plus="syd-opera-house"]')).toHaveAttribute('aria-pressed', 'true');   // the board shows them as in the pile
    await page.locator('#tp-tl-toggle').click(); await settled(page);
    await expect(page.locator('#v1-pile-h')).toHaveText('3 ideas on your shortlist to sort');
    // above the Calendar, List and Map tabs
    const pileY = (await page.locator('#v1-bd').boundingBox()).y, tabsY = (await page.locator('[data-rb-view="cal"]').boundingBox()).y;
    expect(pileY).toBeLessThan(tabsY);
    await page.locator('#v1-bd [data-open="sort"]').click(); await settled(page);
    // It takes over the plan (Back, no cross); the bar names the idea on top and the heading says how many are left
    await expect(page.locator('#tp-pm')).toHaveClass(/is-take/);
    await expect(page.locator('#tp-pm [data-pm-back]')).toHaveAttribute('aria-label', 'Back to Your plan');
    await expect(page.locator('#tp-pm [data-pm-close]')).toBeHidden();
    await expect(page.locator('#tp-pm-kind')).toHaveText(/^Sort .*Opera House/);
    await expect(page.locator('#tp-pm-title')).toHaveText('3 left to sort');
    await expect(page.locator('.v1-so-cal .v1-so-day')).toHaveCount(8);   // a calendar of only their days, 13 to 20 Oct
    await expect(page.locator('.v1-so-n')).toHaveText(/Opera House/);
    await expect(page.locator('.v1-so-fh')).toHaveText(/^Best fit: \w{3} \d+ Oct/);
    await expect(page.locator('.v1-so-why')).toHaveText(/^(Room for|Free before kick-off|The whole day is free)/);   // how much room, not which part (17 Dec 2026)
    // Sort later: to the back of the pile; a swipe to the right brings it back on top, a swipe to the left sends it back again
    await expect(page.locator('[data-so-later]')).toHaveText('Sort later');
    await page.locator('[data-so-later]').click(); await settled(page);
    await expect(page.locator('.v1-so-n')).not.toHaveText(/Opera House/);
    const swipe = async (dx) => {
      const b = await page.locator('.v1-so-img').boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
      await page.mouse.move(x, y); await page.mouse.down();
      for (let k = 1; k <= 8; k++) await page.mouse.move(x + (dx * k) / 8, y, { steps: 2 });
      await page.mouse.up(); await settled(page);
    };
    await swipe(160);
    await expect(page.locator('.v1-so-n')).toHaveText(/Opera House/);
    await swipe(-160);
    await expect(page.locator('.v1-so-n')).not.toHaveText(/Opera House/);
    await swipe(30);   // a short drag springs back
    await expect(page.locator('.v1-so-n')).not.toHaveText(/Opera House/);
    await expect(page.locator('#tp-pm')).toHaveClass(/is-open/);   // and opened nothing
    // Another day from the chips: the line drops Best fit and Put names that day
    const free = page.locator('.v1-so-day:not(:disabled)');
    const d = await free.nth(1).getAttribute('data-so-day');
    await free.nth(1).click(); await settled(page);
    await expect(page.locator(`[data-so-day="${d}"]`)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.v1-so-fh')).not.toHaveText(/Best fit/);
    const put = (await page.locator('[data-so-put]').innerText()).replace('Put on ', '').trim();
    const t1 = (await page.locator('.v1-so-n').innerText()).trim();
    await page.locator('[data-so-put]').click(); await settled(page);
    expect(await page.evaluate((t) => window.tpPicker.state.added.filter((x) => x.title === t).map((x) => x.day), t1)).toEqual([put]);
    await expect(page.locator('#v1-so-count')).toHaveText('2 left to sort');
    await expect(page.locator('.v1-so-head + .v1-so-count')).toHaveText('1 sorted');
    // The foot names it, beside Done and the next Put on (check 10)
    await expect(page.locator('.v1-so-said')).toContainText(t1);
    await expect(page.locator('.v1-so-foot .v1-so-done')).toHaveText('Done');
    // Remove from shortlist
    const t2 = (await page.locator('.v1-so-n').innerText()).trim();
    await page.locator('[data-so-rm]').click(); await settled(page);
    await expect(page.locator('#v1-so-count')).toHaveText('Last one to sort');
    await expect(page.locator('[data-so-later]')).toHaveCount(0);
    expect(await page.evaluate((t) => window.tpPicker.state.added.some((x) => x.title === t), t2)).toBe(false);
    await page.locator('[data-so-put]').click(); await settled(page);
    await expect(page.locator('#tp-pm-title')).toHaveText('All sorted');
    await page.locator('[data-pm-back]').click(); await settled(page);   // Back returns to the plan
    await expect(page.locator('#v1-bd')).toBeHidden();
    await expect(page.locator('#tp-tl')).toHaveClass(/is-open/);
  });

  // 17 Dec 2026 (Mopo: Kiama, an overnight trip, offered only one day): an idea of two days or more is sorted as a run, 1 night
  // to start; 2 nights is a run of three, and a day trip one whole day with a note that it is a long one. The calendar marks every
  // day of it and Put names them all
  test('Sort your ideas puts a two-days-or-more idea on a run of days, or makes it a day trip', async ({ page }) => {
    await toPlan(page);
    await page.evaluate(() => ['tp-liked-v1', 'exp:tp-liked-v1', 'exp:flow-c:tp-liked-v1'].forEach((k) => localStorage.setItem(k, JSON.stringify(['syd-kiama-south-coast', 'syd-byron-bay']))));
    await page.goto('/wireframes/experimental/frame.html?phone');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('#tp-tl-toggle').click(); await settled(page);
    await page.locator('#v1-bd [data-open="sort"]').click(); await settled(page);
    await expect(page.locator('[data-so-put]')).toHaveText(/^Put on \w{3} \d+ and \w{3} \d+ Oct$/);
    await expect(page.locator('[data-so-len="2"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.v1-so-why')).toHaveText(/^Two whole days free in a row, so you can stay over\./);
    await expect(page.locator('#v1-so-oh')).toHaveText('Or start on a different day');
    await expect(page.locator('.v1-so-cal .v1-so-day[aria-pressed="true"]')).toHaveCount(2);
    await page.locator('[data-so-len="1"]').click(); await settled(page);
    await expect(page.locator('[data-so-put]')).toHaveText(/^Put on \w{3} \d+ Oct$/);
    await expect(page.locator('.v1-so-why')).toContainText('so it\u2019s a long day. A night there is easier.');
    await expect(page.locator('#v1-so-oh')).toHaveText('Or pick a different day');
    await expect(page.locator('.v1-so-cal .v1-so-day[aria-pressed="true"]')).toHaveCount(1);
    await page.locator('[data-so-len="3"]').click(); await settled(page);
    await expect(page.locator('.v1-so-cal .v1-so-day[aria-pressed="true"]')).toHaveCount(3);
    await expect(page.locator('[data-so-put]')).toHaveText(/^Put on \w{3} \d+ to \w{3} \d+ Oct$/);
    await page.locator('[data-so-put]').click(); await settled(page);
    expect(await page.evaluate(() => window.tpPicker.state.added.filter((x) => x.id === 'i:syd-kiama-south-coast').map((x) => new Set(x.slots.map((q) => q.d)).size))).toEqual([3]);
    // Byron Bay is too far for a day trip: no Day trip to choose
    await expect(page.locator('.v1-so-n')).toHaveText('Byron Bay and Cape Byron');
    await expect(page.locator('[data-so-len="1"]')).toHaveCount(0);
    await expect(page.locator('[data-so-len="2"]')).toHaveAttribute('aria-pressed', 'true');
  });

  // A day trip goes into the plan as one whole day, labelled Day trip
  test('Sort your ideas: a day trip is added as one whole day', async ({ page }) => {
    await toPlan(page);
    await page.evaluate(() => ['tp-liked-v1', 'exp:tp-liked-v1', 'exp:flow-c:tp-liked-v1'].forEach((k) => localStorage.setItem(k, JSON.stringify(['syd-blue-mountains']))));
    await page.goto('/wireframes/experimental/frame.html?phone');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('#tp-tl-toggle').click(); await settled(page);
    await page.locator('#v1-bd [data-open="sort"]').click(); await settled(page);
    await page.locator('[data-so-len="1"]').click(); await settled(page);
    await page.locator('[data-so-put]').click(); await settled(page);
    const it = await page.evaluate(() => window.tpPicker.state.added.filter((x) => x.id === 'i:syd-blue-mountains')[0]);
    expect(it.kindLabel).toBe('Day trip');
    expect(it.need).toBe('full');
    expect(new Set(it.slots.map((q) => q.d)).size).toBe(1);
  });

  // An idea opened from the board adds to the pile, as its + does, never straight onto a day
  test('an idea opened from the board adds to the pile', async ({ page }) => {
    await toPlan(page);
    await page.locator('[data-bo-mood="All"]').click();
    const c = page.locator('.v1-bo-c').first(), id = await c.getAttribute('data-bo');
    await c.locator('.v1-bo-main').click(); await settled(page);
    await expect(page.locator('[data-pm-add]')).toHaveCount(0);
    const b = page.locator('[data-pm-pile]');
    await expect(b).toContainText('Add to your shortlist');
    await b.click();
    await expect(b).toHaveAttribute('aria-pressed', 'true');
    await expect(b).toContainText('On your shortlist');
    expect(await page.evaluate(() => window.tpPicker.state.added.filter((x) => x.id.startsWith('i:')).length)).toBe(0);
    await page.keyboard.press('Escape'); await settled(page);
    await expect(page.locator(`[data-bo-plus="${id}"]`)).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('Phase 2: Your plan sheet', () => {
  test.use({ viewport: PHONE });

  test('the trip card preview and counts line are gone and Share is the main action, a solid button', async ({ page }) => {
    await toPlan(page);
    await addIdea(page);
    await page.locator('#tp-tl-toggle').click();
    await expect(page.locator('#rb-counts')).toHaveCount(0);
    await expect(page.locator('.rb-card-wrap')).toBeHidden();
    const share = page.locator('#tp-tl-share');
    await expect(share).toBeVisible();
    // Share and export options is the main action, in the solid button colour every main action uses (--btn-bg: Figma's
    // Yellow since 14 Dec 2026; it was the button ink from 11 Dec, and never the colourway, which means yours)
    const ink = await page.evaluate(() => getComputedStyle(document.getElementById('tp-phone')).getPropertyValue('--btn-bg').trim());
    const probe = await page.evaluate((c) => { const i = document.createElement('i'); i.style.color = c; document.getElementById('tp-phone').appendChild(i); const v = getComputedStyle(i).color; i.remove(); return v; }, ink);
    expect(await share.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe(probe);
  });
});

test.describe('Phase 2: Copy plan for a group chat (3 Dec 2026)', () => {
  test.use({ viewport: PHONE });

  test('P30/P81: an optional overnight idea keeps both dates and its status after reload in both copy formats', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Sat 16 Oct', 'Sun 17 Oct');
    await page.locator('[data-bo-mood="All"]').click();
    await page.locator('[data-bo="syd-byron-bay"] [data-bo-plus]').first().click();
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#v1-bd [data-open="sort"]').click();
    await expect(page.locator('.v1-so-fh')).toContainText('Sat 16 and Sun 17 Oct as an option');
    await page.locator('[data-so-put]').click();
    await page.goto('/wireframes/experimental/frame.html?phone&view=plan');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#tp-tl-share').click();
    await page.locator('#tp-ss-copy').click();
    const pre = page.locator('#tp-ss-peek-text');
    await expect(pre).toContainText('Sat 16–Sun 17 Oct: Byron Bay and Cape Byron (optional)');
    await page.locator('#tp-ss-fmt .tp-chip', { hasText: 'For group chat' }).click();
    await expect(pre).toContainText('Sat 16–Sun 17 Oct · Byron Bay and Cape Byron (optional)');
    await expect(pre).toContainText('England v Wales · Stadium Australia');
  });

  test('For group chat sits next to Detailed: the days, the matches, what is added and a link to the plan', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    const title = await addIdea(page);
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#tp-tl-share').click();
    await page.locator('#tp-ss-copy').click();
    await expect(page.locator('#tp-ss-fmt .tp-chip')).toHaveText(['Detailed', 'For group chat', 'For AI assistant']);
    await page.locator('#tp-ss-fmt .tp-chip', { hasText: 'For group chat' }).click();
    const pre = page.locator('#tp-ss-peek-text');
    await expect(pre).toContainText('Rugby World Cup 2027 in NSW');
    await expect(pre).toContainText('In NSW 13 to 20 Oct');
    await expect(pre).toContainText('Sat 16 Oct, 7:45pm · England v Wales · Stadium Australia');
    await expect(pre).toContainText(title);
    await expect(pre).not.toContainText(title + ' (optional)');
    await expect(pre).toContainText(/Who’s in\? The whole plan: http\S+[?&]p=[a-z0-9]{6}/);   // a short sample link (10 Dec 2026)
  });

  // 10 Dec 2026, asked for: the link in the copied text is short, as the real site's would be. With no server, the plan is
  // kept in this browser under the code, so the link opens it here only; a code the browser does not know changes nothing
  test('the plan link is a short code that opens the plan in the browser that made it, and an unknown code offers recovery without changing the plan', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#tp-tl-share').click();
    await page.locator('#tp-ss-copy').click();
    await page.locator('#tp-ss-fmt .tp-chip', { hasText: 'For group chat' }).click();
    const text = await page.locator('#tp-ss-peek-text').innerText();
    const link = /The whole plan: (http\S+)/.exec(text)[1];
    expect(link.length).toBeLessThan(120);
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('tp-links-v1')).length)).toBe(1);   // the same plan, the same code
    await page.evaluate(() => { localStorage.removeItem('tp-pick-v1'); localStorage.removeItem('tp-fc-v1'); });
    await page.goto(link);
    await expect(page.locator('#v1-nar-s1').first()).toContainText('Wed 13 Oct');
    expect(page.url()).not.toMatch(/[?&]p=/);                            // the code comes off the address
    const before = await page.evaluate(() => localStorage.getItem('tp-pick-v1'));
    await page.goto(link.replace(/p=[a-z0-9]{6}/, 'p=zzzzzz'));
    await expect(page.getByRole('dialog', { name: 'We couldn’t open this plan' })).toBeVisible();
    await expect(page.locator('#shared-note')).toHaveText('Ask the person who shared it to send you a copy of their itinerary. Your own plan is still saved.');
    await page.getByRole('button', { name: 'Open my plan', exact: true }).click();
    await expect(page.locator('#v1-nar-s1').first()).toContainText('Wed 13 Oct');
    expect(await page.evaluate(() => localStorage.getItem('tp-pick-v1'))).toBe(before);
    expect(page.url()).not.toMatch(/[?&]p=/);
  });
});

test.describe('Phase 2: the plan (30 Nov 2026)', () => {
  test.use({ viewport: PHONE });

  test('the opening sentence: dates, teams and stay are controls, match names are not, and the knockout rounds open Your matches', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Sat 16 Oct', 'Sun 24 Oct');
    const s1 = page.locator('#v1-nar-s1').first(), s2 = page.locator('#v1-nar-s2').first();
    await expect(s1).toHaveText('You’re here between Sat 16 Oct and Sun 24 Oct to cheer on Wales.');
    await expect(s2).toHaveText('You’re staying in Sydney CBD, and you’re here at the same time as the knockout rounds.');
    expect(await s1.locator('button').allInnerTexts()).toEqual(['Sat 16 Oct and Sun 24 Oct', 'Wales.']);   // the full stop is in the button, so it never starts a line of its own
    expect(await s2.locator('button').allInnerTexts()).toEqual(['Sydney CBD', 'knockout rounds']);
    await expect(page.locator('.rb-later-line')).toHaveCount(0);   // the quiet line it replaces is gone
    // The teams open Your teams; closing it returns focus to the sentence
    await s1.locator('[data-nar-teams]').click();
    await settled(page);
    await expect(page.getByRole('dialog').filter({ hasText: 'Your teams' }).first()).toBeVisible();
    await page.keyboard.press('Escape');
    await settled(page);
    await expect(s1.locator('[data-nar-teams]')).toBeFocused();
    // The knockout rounds open the list from the question
    await s2.locator('[data-open="matches"]').click();
    await settled(page);
    await expect(page.locator('#tp-pm-ms')).toBeVisible();
  });

  test('ideas: a free day’s Add an idea places an add; no “Added to” in the bar', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await addIdea(page);
    await expect(page.locator('#tp-tl-value')).not.toContainText('Added to');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('[data-rb-view="list"]').click();   // the days are a list behind the Calendar / List choice (9 Dec 2026)
    const day = page.locator('.rb-row[data-d="13"]');   // Thu 14 Oct: every day is a row under the calendar (9 Dec 2026)
    await openRow(page, 13);
    await expect(day.locator('.rb-suggest')).toHaveCount(0);   // Suggest ideas is gone (3 Dec 2026)
    await day.locator('[data-bd-fill]').first().click();
    const name = await day.locator('.v1-bd-fl .v1-ir-t').first().innerText();
    await day.locator('.v1-bd-fl .tp-add').first().click();
    await expect(day.locator('.v1-bd-blocks')).toContainText(name);
  });

  test('a match day keeps one travel time; a part that is not free draws no Add an idea', async ({ page }) => {
    await toPlanWith(page, ['Wales', 'Fiji', 'Italy'], 'Fri 1 Oct', 'Sat 30 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('[data-rb-view="list"]').click();   // the days are a list behind the Calendar / List choice (9 Dec 2026)
    const sat = page.locator('.rb-row[data-d="15"]');   // Sat 16 Oct, England v Wales
    await openRow(page, 15);
    await sat.locator('[data-rbc-it]').first().click();   // the match opens to its time, ground and travel
    await expect(sat).not.toContainText('Travel from');
    await expect(sat).toContainText('min away');
    // Sun 17 Oct, Italy v Georgia at 12:15pm takes the morning and daytime; its night stays free (12 Dec 2026), so only
    // the night offers ideas
    const sun = page.locator('.rb-row[data-d="16"]');
    await openRow(page, 16);
    await expect(sun.locator('[data-bd-fill]')).toHaveCount(1);
    await expect(sun.locator('.v1-bd-b:has([data-bd-fill]) .v1-bd-free')).toHaveText('Room for something quick');   // its night, unnamed since 17 Dec 2026
    // Mon 4 Oct, Fiji v Spain at 2:15pm, has one slot before the match (3 Dec 2026), so ideas fit it
    expect(await page.evaluate(() => [1, 2, 3, 5, 18].every((d) => window.tpPicker.ideasForDay(d).length > 0))).toBe(true);
  });

  test('a watch day: the match in its part, the fan zone offer under it, and once added it takes the blocks around kick-off', async ({ page }) => {
    await toPlanWith(page, ['Wales', 'Fiji', 'Italy'], 'Fri 1 Oct', 'Sat 30 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('[data-rb-view="list"]').click();   // the days are a list behind the Calendar / List choice (9 Dec 2026)
    const before = await page.locator('#tp-tl-value').innerText();
    const det = page.locator('.rb-row[data-d="1"]');    // Sat 2 Oct, Wales v Zimbabwe in Adelaide
    await openRow(page, 1);
    // The plan day clean-up (11 Dec 2026): no eyebrow; the match said once, in the part it kicks off in, where to watch it under it
    await expect(det.locator('.rb-r-k')).toHaveCount(0);
    const part = det.locator('.v1-bd-b.is-match');
    await expect(det.locator('.v1-bd-l')).toHaveCount(0);   // the parts are not named since 17 Dec 2026
    await part.locator('[data-rbc-it]').click();   // the match opens to when and where, and where to watch it
    await expect(part).toContainText('12:15pm Adelaide time (12:45pm Sydney time) · Played in Adelaide');
    await expect(part.locator('.v1-fo')).toContainText('Watch it at');
    await part.locator('.v1-fo .tp-add').click();
    await expect(det.locator('.v1-fo .tp-add')).toHaveAttribute('aria-pressed', 'true');
    await expect(det.locator('.v1-bd-b.is-free .v1-bd-free')).toHaveText(['Room for something quick']);   // a 12:45pm kick-off takes the morning and daytime; the night stays free
    await expect(det.locator('.rb-c-things')).toHaveCount(0);        // the screening is not listed again: its Add says Added
    expect(await page.locator('#tp-tl-value').innerText()).not.toBe(before);
    await det.locator('.v1-fo .tp-add').click();                  // Remove
    await expect(det.locator('.v1-bd-blocks')).toContainText('Room for a full day');   // watching from home takes no time from the day
  });

  // 10 Dec 2026, Mopo: on an arrival day, adding an 8:15pm screening took the whole afternoon, so its ideas disappeared
  test('an evening screening on the arrival day is the Night, and the daytime stays free with its ideas', async ({ page }) => {
    await toPlanWith(page, ['England'], 'Sat 2 Oct', 'Tue 12 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#pc .v1-pc-d[data-z="1"]').click();          // Sat 2 Oct: arriving, England v Tonga at 8:15pm in Brisbane
    const day = page.locator('.pd');
    await day.locator('.v1-fo .tp-add').click();
    await expect(day.locator('.v1-fo .tp-add')).toHaveAttribute('aria-pressed', 'true');
    const parts = day.locator('.v1-bd-blocks');
    await expect(day).toContainText('Arrival day');                 // said once, above the parts, not again as Arriving (19 Dec 2026)
    await expect(parts).not.toContainText('Arriving');
    await expect(parts.locator('.v1-bd-free')).toHaveText('Room for half a day');   // the daytime, unnamed since 17 Dec 2026
    await expect(parts.locator('.v1-bd-l')).toHaveCount(0);
    await expect(parts.locator('.v1-bd-b.is-match')).toContainText('England v Tonga');
    await expect(day.locator('[data-pd-add]').first()).toBeVisible();   // You still have time for
  });

  // 10 Dec 2026, Mopo: the Add beside "Watch it at ..." in a day's own sheet did nothing (only the List view row's worked)
  test('a watch day in the day sheet: Add beside “Watch it at” adds the fan zone, and pressed again takes it off', async ({ page }) => {
    await toPlanWith(page, ['Wales', 'Fiji', 'Italy'], 'Fri 1 Oct', 'Sat 30 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#pc .v1-pc-d[data-z="1"]').click();          // Sat 2 Oct, Wales v Zimbabwe in Adelaide
    const day = page.locator('.pd');
    const add = day.locator('.v1-fo .tp-add');
    await expect(add).toHaveAttribute('aria-pressed', 'false');
    await add.click();
    await expect(day.locator('.v1-fo .tp-add')).toHaveAttribute('aria-pressed', 'true');
    await expect(day.locator('.v1-fo .tp-add')).toContainText('Added');
    await expect(day.locator('.v1-fo .tp-add')).toBeFocused();        // the redrawn button keeps focus
    await expect(page.locator('#tp-pm')).toHaveClass(/is-open/);      // the sheet stays open
    await day.locator('.v1-fo .tp-add').click();
    await expect(day.locator('.v1-fo .tp-add')).toHaveAttribute('aria-pressed', 'false');
    await expect(day.locator('.v1-fo .tp-add')).toContainText('Add');
  });

  test('no team: the NSW matches picked on Your matches are on the plan and counted in the sentence', async ({ page }) => {
    await toPlanWith(page, [], 'Wed 13 Oct', 'Wed 20 Oct', 'Sydney CBD', async () => {
      const cards = page.locator('.tp-ms-c:visible');
      await expect(cards).toHaveCount(3);
      for (let i = 0; i < 3; i++) await cards.nth(i).click();   // nothing starts picked with no team (9 Dec 2026)
    });
    await expect(page.locator('#v1-nar-s1').first()).toHaveText(/^You’re here between .+ for the rugby\.$/);
    await expect(page.locator('#tp-tl-toggle')).toContainText('3 matches');
  });

  // 10 Dec 2026, asked for: a match of their team's played interstate, never picked, marked the day as a clash with the
  // one they have tickets for. A day belongs to the match they are going to; a clash is two they picked
  test('a day with a match they are going to and one they are not: no clash, You’re going first; Going to it after all? makes the clash, settled on the day', async ({ page }) => {
    await toPlanWith(page, ['Wales', 'Australia'], 'Thu 7 Oct', 'Sun 31 Oct');
    await expect(page.locator('#tp-tl-toggle .tp-tl-lteams')).toHaveCount(0);   // no teams on the bar once the days are set (17 Dec 2026)
    await page.locator('#tp-tl-toggle').click();
    await expect(page.locator('#tp-tl-label')).toHaveText('Your plan');
    const cell = page.locator('#pc .v1-pc-d[data-z="15"]');             // Sat 16 Oct: England v Wales in Sydney, Australia v Chile in Brisbane
    await expect(cell).not.toHaveClass(/is-clash/);
    await expect(cell.locator('.pc-th--m')).toHaveCount(1);             // only the flags of the match they are going to
    await cell.click();
    const pd = page.locator('.pd');
    const ms = pd.locator('.rb-it--m');
    // In time order (11 Dec 2026, gestalt review): the 4:10pm match they are not at sits quietly in the free part it kicks off
    // in, merged as Morning and daytime; the 7:45pm one they are going to is the Night (12 Dec 2026: Morning, Daytime and Night). No eyebrows: Not going is in its line
    await expect(ms.nth(0)).toHaveClass(/rb-it--not/);
    await expect(ms.nth(0)).toContainText('Not going · 3:10pm Brisbane time (4:10pm Sydney time)');
    await expect(ms.nth(0)).toContainText('Australia v Chile');
    await expect(pd.locator('.v1-bd-b').first().locator('.v1-bd-free')).toHaveText('Room for half a day or more');   // the parts are not named (17 Dec 2026)
    await expect(pd.locator('.v1-bd-b').first().locator('.rb-it--not')).toHaveCount(1);
    await expect(ms.nth(1)).toContainText('England v Wales');
    await expect(pd.locator('.rb-go')).toHaveCount(0);
    await expect(pd.locator('.rb-warn')).toHaveCount(0);
    await expect(pd.locator('.v1-bd-b.is-match .rb-it--m')).toContainText('England v Wales');   // said once, in the part it kicks off in (11 Dec 2026)
    await expect(pd.locator('.v1-bd-b.is-match .v1-bd-m')).toHaveCount(0);   // no second line repeats it
    await ms.nth(0).locator('.rb-nm').click();                          // its sheet says so, with the way to change it
    await expect(page.locator('.tp-pm-not')).toHaveText('You’re not going to this match.');
    await page.locator('.tp-pm-going').click();
    await expect(page.locator('.tp-pm-instead')).toBeFocused();
    await page.locator('[data-pm-back]').click();
    await expect(page.locator('#tp-pm-kind')).toHaveText(DAY_HEAD);
    await settled(page);
    // The clash is settled where it shows: a panel with the two matches as cards, one chosen, saved by Done
    const cl = pd.locator('.rb-cl');
    await expect(cl.locator('.rb-cl-h')).toHaveText('You can’t be at both');
    await expect(cl.locator('.rb-cl-p')).toContainText('Brisbane and Sydney');
    await expect(cl.locator('[data-cl-pick]')).toHaveCount(2);
    await expect(pd.locator('.rb-things .rb-it--m')).toHaveCount(0);    // the cards are the matches: no rows repeat them
    await expect(cl.locator('[data-cl-done]')).toHaveCount(0);
    await cl.locator('[data-cl-pick]').nth(0).click();
    await cl.locator('[data-cl-pick]').nth(1).click();                  // single choice: the second replaces the first
    await expect(cl.locator('[data-cl-pick][aria-pressed="true"]')).toHaveCount(1);
    await expect(cl.locator('[data-cl-done]')).toBeVisible();          // Done shows once a card is picked (11 Dec 2026)
    await expect(cl.locator('[data-cl-pick]').nth(1)).toBeFocused();
    await page.locator('[data-pm-close]').click();                      // nothing is saved before Done
    await expect(cell).toHaveClass(/is-clash/);
    await expect(cell.locator('.pc-warn')).toBeVisible();               // the panel's mark, where the plus sat
    await expect(cell.locator('.pc-plus')).toHaveCount(0);
    await cell.click();
    await expect(cl.locator('[data-cl-pick]').nth(1)).toHaveAttribute('aria-pressed', 'true');   // and the choice is kept
    await cl.locator('[data-cl-done]').click();
    await expect(pd.locator('.rb-cl')).toHaveCount(0);
    await expect(ms.nth(0)).toContainText('Not going');
    await expect(ms.nth(0)).toContainText('Australia v Chile');
    await expect(ms.nth(1)).toContainText('England v Wales');
    await page.locator('[data-pm-close]').click();
    await expect(cell).not.toHaveClass(/is-clash/);
  });

  test('trip map: a stadium opens the stadium and how to get there, never the stay form; a stay beside it joins its pin', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct', 'Around Olympic Park');
    const pin = page.locator('.v1-tm-pin[data-open="stadium:Stadium Australia"]').first();
    await expect(pin).toHaveAttribute('aria-label', /near where you’re staying$/);
    await expect(page.locator('.v1-tm-pin.is-stay')).toHaveCount(0);        // the stay near the ground has no pin of its own
    await expect(page.locator('.v1-tm-pin[data-go-stay]')).toHaveCount(0);  // no pin opens a form
    await pin.dispatchEvent('click');
    await settled(page);
    const pm = page.locator('#tp-pm');
    await expect(pm.locator('#tp-pm-kind')).toHaveText('Stadium');
    await expect(pm.locator('#tp-pm-title')).toHaveText('Stadium Australia');
    await expect(pm.locator('.tp-pm-stadium .cn-pp-h').first()).toHaveText('Getting there');
    await expect(pm.locator('.tp-st-stay')).toContainText('is where you’re staying');
    await expect(pm).not.toContainText('Where are you staying');
    await expect(pm.locator('.tp-ko-row')).toContainText(['England v Wales']);
    // Change is the way to the stay form, one level down, and back returns to the stadium
    await pm.locator('.tp-st-stay [data-go-stay]').click();
    await settled(page);
    await expect(pm).toContainText('Where are you staying');
    await pm.locator('[data-pm-back]').click();
    await settled(page);
    await expect(pm.locator('#tp-pm-title')).toHaveText('Stadium Australia');
  });

  // 13 Dec 2026 (asked for): an idea whose name would run past the map's edge used to be hidden whole, so a tap where it
  // sat landed on the map and expanded it. Now only the name steps out, and the dot opens the idea.
  test('trip map: an idea whose name does not fit keeps its dot, and a tap on the dot opens the idea', async ({ page }) => {
    await toPlanWith(page, ['Australia'], 'Sat 9 Oct', 'Sun 17 Oct');
    const map = page.locator('#v1-tm');
    await map.scrollIntoViewIfNeeded();
    await settled(page);
    const pin = map.locator('.v1-tm-pin[data-open="idea:i:syd-taronga-mosman@9"]');
    await expect(pin.locator('i')).toBeVisible();
    expect(await pin.locator('b').evaluate((e) => getComputedStyle(e).visibility)).toBe('hidden');   // the name is cut, so it steps out
    const dot = await pin.locator('i').boundingBox();
    await page.mouse.click(dot.x + dot.width / 2, dot.y + dot.height / 2);
    await settled(page);
    await expect(page.locator('#tp-pm-title')).toHaveText('Taronga Zoo and Balmoral');
    await expect(map).not.toHaveClass(/is-full/);   // the tap opened the idea, not the expanded map
  });

  // 13 Dec 2026 (reported: the Opera House didn't open, Ku-ring-gai Chase did): an idea in the plan has a pin of its own,
  // which opens the idea without its day. Its id lost its last letter, so nothing opened; now it opens at its day in the plan.
  test('trip map: an idea already in the plan opens its details from its pin', async ({ page }) => {
    await toPlanWith(page, ['Australia'], 'Sat 9 Oct', 'Sun 17 Oct');
    // Add the Opera House evening show from its details on a day (opened from a page control it would go to the pile, 17 Dec 2026)
    await page.evaluate(() => { const w = document.createElement('div'); w.className = 'pd'; const b = document.createElement('button'); b.type = 'button'; b.dataset.open = 'idea:i:syd-night-opera-show@12'; w.appendChild(b); document.querySelector('#v1-tm').parentNode.appendChild(w); b.click(); w.remove(); });
    await settled(page);
    await page.locator('#tp-pm [data-pm-add]').first().click();
    await settled(page);
    await page.keyboard.press('Escape');
    await settled(page);
    const map = page.locator('#v1-tm');
    await map.scrollIntoViewIfNeeded();
    await settled(page);
    const pin = map.locator('.v1-tm-pin.is-added', { hasText: 'An evening show at the Opera House' });
    await expect(pin).toHaveAttribute('data-open', 'idea:i:syd-night-opera-show');
    const dot = await pin.locator('i').boundingBox();
    await page.mouse.click(dot.x + dot.width / 2, dot.y + dot.height / 2);
    await settled(page);
    await expect(page.locator('#tp-pm-title')).toHaveText('An evening show at the Opera House');
    await expect(page.locator('#tp-pm')).toContainText('Added');
  });

  test('calendar: a day opens its sheet; previous and next move between days; free days in a row are one band and one sheet, with ideas for a day or longer and an away link', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.locator('#tp-tl-toggle').click();
    await settled(page);   // the sheet rises
    const cal = page.locator('#pc');
    await expect(cal.locator('.v1-pc-d')).toHaveCount(8);   // their days, one button each
    await expect(cal.locator('.v1-pc-d[data-z="15"]')).toHaveAttribute('aria-label', 'Sat 16 Oct, Match day: England v Wales at 7:45pm');
    // A match shows as its two flags under the date; an empty day shows nothing (9 Dec 2026)
    await expect(cal.locator('.v1-pc-d[data-z="15"] .pc-th--m .tp-fl')).toHaveCount(2);
    await expect(cal.locator('.v1-pc-d[data-z="16"] .pc-th')).toHaveCount(0);
    expect(await cal.locator('.v1-pc-d[data-z="15"]').evaluate((e) => e.offsetHeight)).toBeGreaterThanOrEqual(96);
    // No frame, fill or plus on a cell (11 Dec 2026, the gestalt review): what is on the day is the figure, and a day with
    // nothing on it has a quieter date
    await expect(cal.locator('.v1-pc-d[data-z="16"]')).toHaveClass(/is-empty/);
    await expect(cal.locator('.pc-plus')).toHaveCount(0);
    await expect(cal.locator('.v1-pc-d[data-z="15"]')).not.toHaveClass(/is-empty|is-clash/);
    expect(await cal.locator('.v1-pc-d[data-z="15"]').evaluate((e) => getComputedStyle(e).borderTopColor)).toBe('rgba(0, 0, 0, 0)');
    expect(await cal.locator('.v1-pc-d[data-z="16"] .v1-pc-n').evaluate((e) => getComputedStyle(e).fontWeight)).toBe('400');
    // The opening sentences are not repeated in the sheet (14 Dec 2026, round 2 testing): it starts with the tabs, equal thirds, 36px
    await expect(page.locator('#rb-nar-1')).toHaveCount(0);
    const tabs = page.locator('.rb-view-b');
    await expect(tabs).toHaveText(['Calendar', 'List', 'Map']);
    expect(await tabs.first().evaluate((e) => e.offsetHeight)).toBe(36);
    const ws = await tabs.evaluateAll((bs) => bs.map((b) => Math.round(b.getBoundingClientRect().width)));
    expect(Math.max(...ws) - Math.min(...ws)).toBeLessThanOrEqual(1);
    // Calendar or List, one at a time: the list is not under the calendar (9 Dec 2026)
    await expect(page.locator('#rb-list')).toBeHidden();
    await expect(page.locator('#tp-tl-share')).toBeVisible();
    await cal.locator('.v1-pc-d[data-z="15"]').click();
    await settled(page);
    const pd = page.locator('#tp-pm .pd');
    await expect(pd.locator('.pd-t')).toHaveText('Sat 16 Oct');
    await expect(page.locator('#tp-pm-kind')).toHaveText('Sat 16 Oct');   // the date heads the sheet (12 Dec 2026); in the body it is for screen readers
    await expect(pd.locator('.pd-t')).toHaveClass(/visually-hidden/);
    await expect(pd).toContainText('England v Wales');
    await expect(cal.locator('.v1-pc-d.is-sel')).toHaveAttribute('data-z', '15');
    // Next names where it goes: the free days after it
    await expect(pd.locator('[data-pd-go="1"]')).toContainText('Sun 17 to Wed 20 Oct');   // the free days after it, as one
    await pd.locator('[data-pd-go="1"]').click();
    await settled(page);
    await expect(pd.locator('[data-pd-go="-1"]')).toBeFocused();   // the last of the trip: next has gone, so focus is on previous
    // Free days in a row are one sheet, whichever is tapped (11 Dec 2026: it was a stepper). No line or count on the calendar (15 Dec 2026, F-034)
    await expect(cal.locator('.v1-pc-d[data-z="16"]')).toHaveAttribute('aria-label', /free days in a row/);
    await expect(cal.locator('.v1-pc-d[data-z="15"]')).not.toHaveAttribute('aria-label', /free days in a row/);
    await expect(cal.locator('.pc-run')).toHaveCount(0);
    await expect(pd.locator('.pd-t')).toHaveText('Sun 17 to Wed 20 Oct');
    await expect(pd.locator('.pd-k')).toHaveText('Four free days');
    await expect(page.locator('#tp-pm-kind')).toHaveText('Sun 17 to Wed 20 Oct');   // the header follows Next
    await expect(cal.locator('.v1-pc-d.is-sel')).toHaveCount(4);
    await expect(pd.locator('#pd-ideas-h')).toHaveText('For a day');
    await expect(pd.locator('#pd-long-h')).toHaveText('Overnight or longer');
    // The away link marks the whole run, and takes it off again
    await expect(pd.locator('[data-pd-away]')).toHaveText('I’m away these days');
    await pd.locator('[data-pd-away]').click();
    await expect(pd.locator('[data-pd-away]')).toHaveAttribute('aria-pressed', 'true');
    await expect(cal.locator('.v1-pc-d.is-away')).toHaveCount(4);            // away days are grey, with no plus
    await expect(cal.locator('.v1-pc-d.is-away .pc-plus')).toHaveCount(0);
    await expect(cal.locator('.v1-pc-d.is-away .pc-away')).toHaveText(['Away', 'Away', 'Away', 'Away']);   // the word sits where the plus would (10 Dec 2026)
    await expect(pd.locator('.pd-ideas')).toHaveCount(0);
    expect(await page.evaluate(() => window.tpPicker.ideasForDay(16).length + window.tpPicker.ideasForDay(17).length)).toBe(0);
    await pd.locator('[data-pd-away]').click();
    await expect(pd.locator('.pd-t')).toHaveText('Sun 17 to Wed 20 Oct');
    // Tapping a later day of the run opens the same sheet
    await page.locator('#tp-pm [data-pm-close]').click();
    await settled(page);
    await cal.locator('.v1-pc-d[data-z="18"]').click();
    await settled(page);
    await expect(pd.locator('.pd-t')).toHaveText('Sun 17 to Wed 20 Oct');
    // Add from the ideas that fit: it shows on the day at once
    const name = await pd.locator('.pd-ideas .v1-ir-t').first().innerText();
    await pd.locator('.pd-ideas [data-pd-add]').first().click();
    await settled(page);
    await expect(pd.locator('.v1-bd-blocks').first()).toContainText(name);
    await expect(pd.locator('.pd-t')).toHaveText('Sun 17 to Wed 20 Oct');   // the sheet stays on the run, each day under its date
    // The cross closes it, and focus is back on that day in the calendar
    await page.locator('#tp-pm [data-pm-close]').click();
    await settled(page);
    await expect(cal.locator('.v1-pc-d[data-z="18"]')).toBeFocused();   // the day that opened it
    await expect(cal.locator('.v1-pc-d.is-sel')).toHaveCount(0);
    await expect(cal.locator('.v1-pc-d[data-z="16"] .pc-th--p')).toHaveCount(1);   // what was planned shows as its photo
    await page.locator('[data-rb-view="list"]').click();
    await openRow(page, 16);
    await expect(page.locator('.rb-row[data-d="16"]')).toContainText(name);
    await expect(cal).toBeHidden();
  });
});

// Another NSW match on one of their days (30 Nov 2026): the big screen (B) or a day trip (C), else nothing; the match day as a timeline
test.describe('Phase 2: second match on a day', () => {
  test.use({ viewport: PHONE });
  const states = (page) => page.evaluate(() => { const tp = window.tpPicker, t = tp.state.trip, o = {}; for (let d = tp.isoDay(t.from); d <= tp.isoDay(t.to); d++) tp.secondOn(d).forEach((s) => { o[s.m.f.t] = s.state; }); return o; });
  // Test-only fixture change: England v Wales moved onto France's day at Stadium Australia, at the kick-off given
  const sameDay = async (page, k) => page.route('**/experimental/**/concepts-fixtures.js', async (r) => {
    const res = await r.fetch(), body = (await res.text()).replace('{"d": "Sat 16 Oct", "t": "England v Wales", "s": "Pool F", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "7:45pm"}', `{"d": "Sun 17 Oct", "t": "England v Wales", "s": "Pool F", "v": "Stadium Australia", "p": "Sydney Olympic Park", "k": "${k}"}`);
    await r.fulfill({ response: res, body });
  });

  test('Sun 17 Oct: Italy v Georgia in Newcastle is the fan zone big screen (B)', async ({ page }) => {
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    expect((await states(page))['Italy v Georgia']).toBe('B');
  });

  test('two Sydney matches on one day: an earlier one is the big screen (B) whatever the gap; a later one is not shown', async ({ page }) => {
    await sameDay(page, '12:15pm');
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    expect((await states(page))['England v Wales']).toBe('B');   // was both matches (A), removed 30 Nov 2026
    await page.unroute('**/experimental/**/concepts-fixtures.js');
    await sameDay(page, '9:00pm');
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    expect((await states(page))['England v Wales']).toBeUndefined();
  });

  test('a Newcastle match on a free day is a day trip (C), and once that day is taken it is not shown', async ({ page }) => {
    await toPlanWith(page, ['France'], 'Sat 9 Oct', 'Sun 17 Oct');
    expect((await states(page))['Uruguay v Portugal']).toBe('C');
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:test-half', kind: 'place', idea: 'half', title: 'Test', day: 'Mon 11 Oct', slots: [{ d: 10, b: 'am' }] }));
    await expect.poll(async () => (await states(page))['Uruguay v Portugal']).toBeUndefined();
  });



  test('without fan zone hours the big screen suggestion goes', async ({ page }) => {
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    await page.evaluate(() => { (window.v1FanSpots || []).forEach((s) => { s.opens = ''; }); window.tpPicker.render(true); });
    expect((await states(page))['Italy v Georgia']).toBeUndefined();
  });
});

// 3 Dec 2026, asked for after testing: a tester moved from Surry Hills to Bondi and moved their arrival day with the opening
// sentence, and one idea card read both "from Bondi" and "from Surry Hills" while the copied plan and the route kept the old
// place. Everything that reads where they stay, or their days, now reads the one current value: an added idea keeps no copy
// of its travel line (v1-teams.js bare(), tp.itemPlace), and an idea no longer free in the new days is placed again.
test.describe('Phase 2: one current stay and one set of days', () => {
  test.use({ viewport: PHONE });
  const OLD = /Surry Hills|13 Oct|2027-10-13|-33\.885(,|%2C)151\.211/;   // the old stay by name and by its point, the old first day
  // Everything a person could read, follow or take away: the page's text, labels and links (what renders), every copied
  // format, the table, the calendar and maps lists, the route, the share text and the share link's saved plan
  async function mentions(page) {
    return page.evaluate((src) => {
      const R = new RegExp(src), hits = [];
      const dec = (v) => { try { return decodeURIComponent(v); } catch (e) { return v; } };   // plain text with a % in it (Your plan is 20% full)
      // Not the stay or the days: Surry Hills as an idea on Home's map, in the getting-around note and in the list of places to
      // stay; and 13 Oct as a plain date in a calendar or as a day on the plan's calendar
      const fine = (el, v) => el.closest('.ex-wm-dot, .tp-fr-p, .tp-place-opt') || (el.closest('.tp-cal-d, .v1-pc-d') && /^\w{3} 13 Oct(, outside your days)?$/.test(v));
      const walk = (n) => {
        if (n.nodeType === 3) { if (R.test(n.data) && n.parentElement.checkVisibility() && !fine(n.parentElement, n.data.trim())) hits.push('text: ' + n.data.trim()); return; }
        if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE)$/.test(n.tagName)) return;
        if (n.checkVisibility()) for (const a of ['aria-label', 'href', 'title', 'data-why']) { const v = n.getAttribute(a); if (v && R.test(dec(v)) && !fine(n, v)) hits.push(a + ': ' + v); }
        n.childNodes.forEach(walk);
      };
      walk(document.getElementById('tp-phone'));
      const sh = window.__shares[window.__shares.length - 1];
      sh.formats.forEach((f) => { if (R.test(f.text())) hits.push('copied ' + f.id); });
      for (const k of ['table', 'cal', 'places', 'route', 'share']) { const v = JSON.stringify(sh[k]()); if (R.test(dec(v))) hits.push(k); }
      // The link is a short code (10 Dec 2026); what it opens is the record this browser kept under that code
      const code = new URL(sh.link()).searchParams.get('p');
      const kept = JSON.parse(localStorage.getItem('tp-links-v1') || '[]').filter((x) => x.c === code)[0];
      if (!kept || R.test(JSON.stringify(kept.r))) hits.push('share link');
      return hits;
    }, OLD.source);
  }

  test('P39: shorter dates reconcile activities and exports, longer dates restore the match', async ({ page }) => {
    await page.addInitScript(() => { window.__shares = []; let v; Object.defineProperty(window, 'tpShare', { configurable: true, get: () => v, set(x) { v = x; const c = x.create; x.create = (s) => { window.__shares.push(s); return c(s); }; } }); });
    await toPlan(page);
    await page.evaluate(() => {
      const add = (id, day, slots) => window.tpPicker.addItem({ id, kind: 'place', title: id, day, slots }, true);
      add('e:ev-harbour-jazz', 'Fri 15 Oct');
      add('i:syd-rocks-barangaroo', 'Wed 13 Oct', [{ d: 12, b: 'pm' }]);
      add('i:syd-kiama-south-coast', 'Thu 14 Oct', [13, 14].flatMap(d => ['am', 'pm'].map(b => ({ d, b }))));
    });
    await page.locator('[data-nar-days]:visible').first().click();
    for (const day of ['Sat 16 Oct', 'Sun 17 Oct', 'Mon 18 Oct']) {
      await page.locator(`[role=dialog]:visible button[aria-label^="${day}"]`).first().click();
    }
    await page.getByRole('button', { name: /Use these dates/ }).click();
    await expect(page.locator('.tp-toast:visible')).toContainText('1 match falls outside');
    await expect(page.getByRole('button', { name: 'View shortlist' })).toBeVisible();
    await page.getByRole('button', { name: 'View shortlist' }).click();
    await expect(page.locator('#v1-bd .v1-pile-go')).toBeVisible();
    const result = await page.evaluate(() => {
      const tp = window.tpPicker, sh = window.__shares.at(-1);
      const code = new window.URL(sh.link()).searchParams.get('p');
      const snapshot = JSON.parse(localStorage.getItem('tp-links-v1')).find(x => x.c === code);
      return {
        pile: JSON.parse(localStorage.getItem('tp-liked-v1')),
        day: tp.state.added.find(x => x.id === 'i:syd-rocks-barangaroo').day,
        exports: JSON.stringify([sh.formats.map(f => f.text()), sh.table(), sh.cal(), sh.share(), snapshot]),
        trip: tp.state.trip, teams: tp.state.picked
      };
    });
    expect(result.pile).toEqual(expect.arrayContaining(['e:ev-harbour-jazz', 'syd-kiama-south-coast']));
    expect(result.day).toBe('Mon 18 Oct');
    expect(result.exports).not.toContain('England v Wales');
    expect(result.trip).toMatchObject({ from: '2027-10-18', base: 'Sydney CBD' });
    expect(result.teams).toContain('Wales');
    await page.goto('/wireframes/experimental/frame.html?phone&view=plan');
    await page.evaluate(() => window.tpPicker.setTrip({ ...window.tpPicker.state.trip, from: '2027-10-13' }));
    expect(await page.evaluate(() => window.tpPicker.userMatches().map(m => m.key))).toContain('Sat 16 Oct|England v Wales');
  });

  test('P15: optional stay dates guide sorting and never move existing activities', async ({ page }) => {
    await toPlan(page);
    const summary = page.locator('#v1-nar-s2').first();
    const edit = summary.locator('[data-plan-moves]');
    await expect(edit).toHaveCount(0);
    await summary.locator('[data-go-stay]').first().click();
    await page.locator('#tp-splace-sel').selectOption('Newcastle');
    await page.locator('[data-dclose]').click();
    await expect(edit).toHaveText('Add dates to your stays');
    await page.locator('[data-bo-mood="All"]').click();
    const idea = page.locator('[data-bo="syd-rocks-barangaroo"]').first();
    await idea.locator('.v1-bo-main').click();
    await expect(page.locator('#tp-pm')).toContainText('From Sydney CBD');
    await expect(page.locator('#tp-pm')).toContainText('From Newcastle');
    await page.keyboard.press('Escape');
    await edit.click();
    await expect(page.locator('[data-moves-save]')).toBeDisabled();
    await page.locator('[data-swap-stay]').click();
    await page.locator('[data-move-date]').selectOption('2027-10-17');
    await page.locator('[data-moves-save]').click();
    await expect(summary).toContainText('Newcastle (13 to 17 Oct)');
    await page.goto('/wireframes/experimental/frame.html?phone&view=plan');
    await expect(summary).toContainText('Sydney CBD (17 to 20 Oct)');
    expect(await page.evaluate(() => {
      const tp = window.tpPicker;
      return tp.narKit.goRoute(tp.userMatches().find(m => m.key.includes('England v Wales')).f).from;
    })).toBe('Newcastle');
    await page.locator('[data-bo-mood="All"]').click();
    await idea.locator('[data-bo-plus]').click();
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#v1-bd [data-open="sort"]').click();
    await expect(page.locator('.v1-so-fh')).toContainText('Mon 18 Oct');
    await expect(page.locator('.v1-so-why')).toContainText('from Sydney CBD');
    await page.locator('[data-so-put]').click();
    await page.goto('/wireframes/experimental/frame.html?phone&view=plan');
    await edit.click();
    await page.locator('[data-move-date]').selectOption('2027-10-18');
    await page.locator('[data-moves-save]').click();
    await expect(summary).toContainText('overlaps a day you move');
    expect(await page.evaluate(() => window.tpPicker.state.added.find(x => x.id === 'i:syd-rocks-barangaroo').day)).toBe('Mon 18 Oct');
    await edit.click();
    await page.locator('[data-moves-remove]').click();
    await expect(edit).toHaveText('Add dates to your stays');
    await expect(summary).not.toContainText('overlaps');
  });

  test('P15: three stays, cancellation and shorter trips', async ({ page }) => {
    await toPlan(page);
    await page.evaluate(() => window.tpPicker.setTrip({ ...window.tpPicker.state.trip, base2: 'Newcastle|Parramatta' }));
    const edit = page.locator('#v1-nar-s2 [data-plan-moves]').first();
    await edit.click();
    await page.locator('[data-swap-stay="2"]').click();
    await page.locator('[data-dclose]').click();
    await edit.click();
    await expect(page.locator('[data-move-date="0"]').locator('..')).toContainText('Newcastle');
    await page.locator('[data-move-date="0"]').selectOption('2027-10-15');
    await expect(page.locator('[data-move-date="1"] option[value="2027-10-15"]')).toHaveCount(0);
    await page.locator('[data-move-date="1"]').selectOption('2027-10-18');
    await page.locator('[data-moves-save]').click();
    expect(await page.evaluate(() => [13, 14, 15, 17, 18].map(window.tpPicker.dayStays))).toEqual([
      ['Sydney CBD'], ['Sydney CBD', 'Newcastle'], ['Newcastle'], ['Newcastle', 'Parramatta'], ['Parramatta']
    ]);
    await page.evaluate(() => window.tpPicker.setTrip({ ...window.tpPicker.state.trip, to: '2027-10-14' }));
    await expect(edit).toHaveCount(0);
    expect(await page.evaluate(() => window.tpPicker.state.trip.moves)).toBeUndefined();
  });

  test('changing where you stay and your first day leaves no trace of the old ones', async ({ page }) => {
    await page.addInitScript(() => { window.__shares = []; let v; Object.defineProperty(window, 'tpShare', { configurable: true, get: () => v, set(x) { v = x; const c = x.create; x.create = (s) => { window.__shares.push(s); return c(s); }; } }); });
    // Wales, 13 to 20 Oct, staying in Surry Hills (found through Find a place in NSW)
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-card2:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await setDays(page, 'Wed 13 Oct', 'Wed 20 Oct');
    await page.getByRole('button', { name: /^Next/ }).last().click();
    await attendNSW(page);
    await page.getByRole('button', { name: /Next: your stay/ }).click();
    await page.getByRole('button', { name: /Find a place in NSW/ }).click();
    await page.locator('input[type=search]:visible').last().fill('Surry');
    await page.locator('button.tp-place-opt:visible', { hasText: 'Surry Hills' }).click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await expect(page.locator('#v1-board')).toBeAttached();
    await settled(page);
    // Three ideas, each added from its details
    for (let k = 0; k < 3; k++) await addIdea(page);
    const ideas = () => page.evaluate(() => window.tpPicker.state.added.filter((x) => x.id.startsWith('i:')));
    expect((await ideas()).length).toBe(3);
    expect((await ideas()).some((x) => x.day === 'Wed 13 Oct')).toBe(true);   // the arrival afternoon has one
    expect(await mentions(page)).toEqual(expect.arrayContaining(['copied detailed', 'share', 'share link']));   // the check sees the old ones
    const daysBefore = await page.evaluate(() => window.tpPicker.stayGrid().rows.length);

    // Bondi, from the opening sentence's place
    await page.locator('button.v1-nar-b[data-go-stay]:visible').first().click();
    // The places are pills picked together (9 Dec 2026): Bondi is added, then Surry Hills is taken off
    await page.getByRole('dialog').getByRole('combobox', { name: /Add another place in NSW/ }).selectOption('Bondi');
    await settled(page);
    await page.getByRole('dialog').locator('.tp-chip', { hasText: 'Surry Hills' }).click();
    await settled(page);
    await page.keyboard.press('Escape'); await settled(page);
    // Arriving a day later, from the opening sentence's dates
    await page.locator('button.v1-nar-b[data-nar-days]:visible').first().click();
    await page.getByRole('dialog').locator('button[aria-label^="Thu 14 Oct"]').first().click();
    await page.getByRole('dialog').locator('button[aria-label^="Wed 20 Oct"]').first().click();
    await page.getByRole('dialog').getByRole('button', { name: /Use these dates/ }).click();
    await settled(page);

    expect(await page.evaluate(() => window.tpPicker.state.trip)).toMatchObject({ from: '2027-10-14', to: '2027-10-20', base: 'Bondi' });
    await expect(page.locator('button.v1-nar-b[data-nar-days]:visible').first()).toHaveText('Thu 14 Oct and Wed 20 Oct');
    // The three ideas are still in the plan, each on a free half day inside the new days, and none keeps a travel line
    const after = await ideas();
    expect(after.length).toBe(3);
    for (const it of after) {
      expect(it.place).toBeUndefined();
      expect(['Thu 14 Oct', 'Fri 15 Oct', 'Sun 17 Oct', 'Mon 18 Oct', 'Tue 19 Oct', 'Wed 20 Oct']).toContain(it.day);
      expect(it.slots.some((s) => s.d === 13 && s.b === 'am')).toBe(false);   // the arrival morning is not free time
    }
    // The free-time count follows the days: a day fewer
    expect(await page.evaluate(() => window.tpPicker.stayGrid().rows.length)).toBe(daysBefore - 1);
    // Nothing on the page, in the Your plan sheet or in anything copied or shared mentions Surry Hills or 13 Oct
    expect(await mentions(page)).toEqual([]);
    await page.locator('#tp-tl-toggle, .tp-tl-exp').first().click();
    await settled(page);
    expect(await mentions(page)).toEqual([]);
    const copied = await page.evaluate(() => window.__shares[window.__shares.length - 1].formats[0].text());
    expect(copied).toContain('Staying in Bondi');
    expect(copied).toMatch(/from Bondi/);
  });
});

// 3 Dec 2026, asked for after testing: on a match day a morning was filled, the afternoon said Free, and nothing could go there.
// The screen never looks open when it isn't: a full-day idea's other half is taken by it; a free half has Add an idea, with the
// half-day ideas nearest the other half's place first; and a match day's time before kick-off is one slot.
test.describe('Phase 2: free halves that look free can be filled', () => {
  test.use({ viewport: PHONE });
  const blocks = (page, d) => page.evaluate((x) => window.tpPicker.dayBlocks(x).replace(/<span class="visually-hidden">[^<]*<\/span>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), d);
  test('a full-day idea takes the whole day, a match day has one slot before kick-off, and Add an idea fills a free half', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-card2:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await setDays(page, 'Wed 13 Oct', 'Wed 20 Oct');
    await page.getByRole('button', { name: /^Next/ }).last().click();
    await attendNSW(page);
    await page.getByRole('button', { name: /Next: your stay/ }).click();
    await page.getByRole('button', { name: /Find a place in NSW/ }).click();
    await page.locator('input[type=search]:visible').last().fill('Surry');
    await page.locator('button.tp-place-opt:visible', { hasText: 'Surry Hills' }).click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await settled(page);
    // England v Wales, Sat 16 Oct at 7:45pm: an evening kick-off is the day's Night, and the morning and daytime stay free (10 Dec 2026, Mopo; named Night 12 Dec 2026)
    expect(await blocks(page, 15)).toBe('Nothing planned yet Show more ideas Nothing planned yet Show more ideas England v Wales, 7:45pm at Stadium Australia');   // the engine's blocks, unnamed since 17 Dec 2026   // the match itself, not Taken by the match (9 Dec 2026)
    // A full-day idea holding only a morning (an older save): the daytime is taken by it, never Free, and counts as used
    const free = () => page.evaluate(() => window.tpPicker.stayGrid().rows.reduce((n, r) => n + (r.am.s === 'used') + (r.pm.s === 'used'), 0) / 2);
    const before = Number(await free());
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:syd-taronga-mosman', kind: 'place', idea: 'day', title: 'Taronga Zoo and Balmoral', kindLabel: 'Full day', day: 'Sun 17 Oct', slots: [{ d: 16, b: 'am' }], when: 'Sun 17 Oct morning', need: 'full', dur: 'Full day' }));
    await settled(page);
    expect(await blocks(page, 16)).toMatch(/^Taronga Zoo and Balmoral .*Taken by Taronga Zoo and Balmoral, full day Nothing planned yet Show more ideas$/);   // its night stays free (12 Dec 2026)
    expect(Number(await free())).toBe(before + 1);
    // A half-day idea in a morning: the daytime's Add an idea lists half-day ideas nearest that morning's place first
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:syd-newtown', kind: 'place', idea: 'half', title: 'Newtown and King Street', kindLabel: 'Half day', day: 'Thu 14 Oct', slots: [{ d: 13, b: 'am' }], when: 'Thu 14 Oct morning', need: 'half', dur: 'Half day' }));
    await settled(page);
    await page.locator('#tp-tl-toggle, .tp-tl-exp').first().click();
    await page.locator('[data-rb-view="list"]').click();   // the days are a list behind the Calendar / List choice (9 Dec 2026)
    await settled(page);
    await openRow(page, 13);
    const add = page.locator('button.v1-bd-add:visible', { hasText: 'Show more ideas' }).filter({ has: page.locator('text=for Thu 14 Oct') });
    await add.scrollIntoViewIfNeeded(); await add.click(); await settled(page);
    const list = page.locator('.v1-bd-fl:visible');
    await expect(list.locator('.rb-move-h')).toHaveText(/nearest to Newtown and King Street first/);
    const mins = await list.locator('.v1-ir-k').allTextContents();
    expect(mins.length).toBeGreaterThan(1);
    expect(mins.every((t) => /from Newtown and King Street/.test(t))).toBe(true);
    const first = await list.locator('.v1-ir-t').first().textContent();
    await list.locator('button[data-bd-put]').first().click(); await settled(page);
    const placed = await page.evaluate((t) => window.tpPicker.state.added.find((x) => x.title === t), first);
    expect(placed.slots).toEqual([{ d: 13, b: 'pm' }]);
    expect(await blocks(page, 13)).not.toMatch(/Free/);
    await expect(page.locator('.v1-bd-fl:visible')).toHaveCount(0);
  });
});

// 13 Dec 2026, asked for: the List view is a quick overview. A day is one line (its date, its match and kick-off, a mark for
// each part and a count); opened, its things by name under their parts; a name opens to the rest. No prices or travel
// times until a thing is opened; the days a two-day idea takes are one row
test.describe('Phase 2: the compact List view (13 Dec 2026)', () => {
  test.use({ viewport: PHONE });

  test('days open to names and names open to the rest; what is open is kept while the plan is open', async ({ page }) => {
    await toPlanWith(page, ['Japan'], 'Fri 8 Oct', 'Tue 12 Oct');
    await page.evaluate(() => {
      const tp = window.tpPicker;
      tp.addItem({ id: 'i:syd-opera-house', kind: 'place', idea: 'half', title: 'Sydney Opera House and the Botanic Garden', kindLabel: 'Half day', day: 'Sat 9 Oct', slots: [{ d: 8, b: 'am' }], when: 'Sat 9 Oct morning', need: 'half', dur: 'Half day' });
      tp.addItem({ id: 'i:syd-blue-mountains', kind: 'place', idea: 'day', title: 'Blue Mountains from Katoomba', kindLabel: 'Two days or more', day: 'Sun 10 Oct', slots: [{ d: 9, b: 'am' }, { d: 9, b: 'pm' }, { d: 10, b: 'am' }, { d: 10, b: 'pm' }], when: 'Sun 10 to Mon 11 Oct', need: 'two', dur: 'Two days or more' });
    });
    await page.locator('#tp-tl-toggle').click();
    await page.locator('[data-rb-view="list"]').click();
    await settled(page);
    const sat = page.locator('.rb-row[data-d="8"]'), head = sat.locator('[data-rbc-day]');
    // Closed: one line, no prices or travel times, nothing inside to tab to
    await expect(head).toHaveAttribute('aria-expanded', 'false');
    await expect(sat.locator('.rb-c-date')).toHaveText('Sat 9 Oct');
    await expect(sat.locator('.rb-c-m')).toContainText(/ v .* · \d{1,2}:\d{2}(am|pm)( \w+ time)?$/);
    await expect(sat.locator('.rb-c-mk .v1-gl')).toHaveCount(1);   // how full the day is: its glass (17 Dec 2026; it was a mark a part)
    await expect(sat.locator('.rb-c-n')).toHaveText('1 thing planned');
    const seen = (l) => l.evaluate((e) => e.innerText);   // what shows, not what waits hidden
    expect(await seen(page.locator('#rb-list'))).not.toMatch(/\$|min walk|hr away|min away/);
    await expect(sat.locator('.rb-c-body')).toBeHidden();
    // Opened: the names under their parts, still no price or travel time
    await head.click();
    await expect(head).toHaveAttribute('aria-expanded', 'true');
    await expect(head).toBeFocused();
    const idea = sat.locator('[data-rbc-it="i:syd-opera-house@8"]');
    await expect(idea).toHaveText('Sydney Opera House and the Botanic Garden');
    expect(await seen(sat.locator('.rb-c-body'))).not.toMatch(/\$|Free|min walk|hr away|min away/);
    // An idea opens to its picture, travel time, price, what it is and its menu
    await idea.click();
    const card = sat.locator('.rb-ci-d:visible');
    await expect(card.locator('.rb-img')).toHaveCount(1);
    await expect(card.locator('.v1-bd-tt')).toContainText(/min .*· Free/);
    await expect(card.locator('.rb-ci-p')).toContainText('Bennelong Point');
    await expect(card.locator('[data-bd-more]')).toHaveCount(1);
    // A two-day idea: its days are one row (13 Dec 2026, asked for: merge them), the idea once under Both days, then each day
    const run = page.locator('.rb-row[data-d="9"]');
    await expect(page.locator('.rb-row[data-d="10"]')).toHaveCount(0);
    await expect(run.locator('.rb-c-date')).toHaveText('Sun 10 to Mon 11 Oct');
    await expect(run.locator('.rb-c-mk')).toHaveCount(2);
    await expect(run.locator('.rb-c-n')).toHaveText('1 thing planned');
    await openRow(page, 9);
    await expect(run.locator('.rb-c-long .v1-bd-l')).toHaveText('Both days');
    await expect(run.locator('[data-rbc-it^="i:syd-blue-mountains@"]')).toHaveCount(1);
    await expect(run.locator('.rb-c-dh')).toHaveText(['Sun 10 Oct', 'Mon 11 Oct']);
    await run.locator('[data-rbc-it^="i:syd-blue-mountains@"]').click();
    await expect(run.locator('.rb-ci-d:visible .v1-bd-tt')).toContainText('Sun 10 to Mon 11 Oct');
    // Kept across Calendar and back; closed again when the plan next opens
    await page.locator('[data-rb-view="cal"]').click();
    await page.locator('[data-rb-view="list"]').click();
    await expect(head).toHaveAttribute('aria-expanded', 'true');
    await expect(idea).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await settled(page);
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    if (await page.locator('[data-rb-view="list"]').getAttribute('aria-pressed') !== 'true') await page.locator('[data-rb-view="list"]').click();
    await expect(page.locator('.rb-row[data-d="8"] [data-rbc-day]')).toHaveAttribute('aria-expanded', 'false');
    // Remove from an idea's menu: the day stays open and says what is left
    await openRow(page, 8);
    await page.locator('[data-rbc-it="i:syd-opera-house@8"]').click();
    await page.locator('.rb-row[data-d="8"] .rb-ci-d:visible [data-bd-more]').click();
    await page.locator('.rb-row[data-d="8"] [role="menuitem"]', { hasText: 'Remove' }).click();
    await expect(page.locator('.rb-row[data-d="8"] [data-rbc-day]')).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.rb-row[data-d="8"]')).not.toContainText('Sydney Opera House');
  });
});

// The planner panel critique (3 Dec 2026): one count, no repeated sentences, compact idea rows, the bar at the foot on desktop
test.describe('Phase 2: the plan panel, trimmed (3 Dec 2026)', () => {
  test.use({ viewport: PHONE });

  test('the sheet does not repeat the page’s sentences and has no Suggest ideas; the pill reads Your plan', async ({ page }) => {
    await toPlan(page);
    await expect(page.locator('#tp-tl-word')).toHaveText('Your plan');
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await expect(page.locator('#tp-tl-panel .rb-top')).toHaveCount(0);
    await expect(page.locator('.rb-suggest, .v1p-ideas')).toHaveCount(0);
  });

  test('an all-day free slot offers Add an idea, listed as compact rows with square pictures', async ({ page }) => {
    await toPlan(page);
    await page.locator('#tp-tl-toggle').click();
    await page.locator('[data-rb-view="list"]').click();   // the days are a list behind the Calendar / List choice (9 Dec 2026)
    await settled(page);
    const day = page.locator('.rb-row[data-d="13"]');   // Thu 14 Oct, nothing planned
    await openRow(page, 13);
    const fill = day.locator('[data-bd-fill$="all"]');
    await expect(fill).toHaveCount(1);
    await fill.click();
    await settled(page);
    const list = day.locator('.v1-bd-fl');
    await expect(list.locator('.rb-move-h')).toHaveText('Ideas that fit Thu 14 Oct');
    const rows = list.locator('.v1-ir');
    expect(await rows.count()).toBeGreaterThan(0);
    const img = rows.first().locator('.v1-ir-img');
    expect(await img.evaluate((e) => { const s = getComputedStyle(e); return [Math.round(e.getBoundingClientRect().width), s.borderTopLeftRadius]; })).toEqual([44, '6px']);   // the day's own list: 44px with soft corners (11 Dec 2026, the clean-up)
    // Fill toggle again closes the list
    await fill.click();
    await expect(day.locator('.v1-bd-fl')).toHaveCount(0);
  });

});

test.describe('Phase 2: the plan bar on desktop (3 Dec 2026)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // 12 Dec 2026 (asked for): the bar and the open plan run almost the full window width, the page darkens behind the open
  // plan, a day opens as a sidebar beside the calendar, and calendar entries carry their names
  test('the bar floats at the page foot almost full width and closes with a cross; the open plan darkens the page', async ({ page }) => {
    await toPlan(page);
    await settled(page);
    const bar = await page.locator('#tp-tl').evaluate((e) => { const r = e.getBoundingClientRect(); return { b: Math.round(innerHeight - r.bottom), w: Math.round(r.width) }; });
    expect(bar.b).toBe(24);
    expect(bar.w).toBeGreaterThan(1300);
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    const close = page.locator('#tp-tl-close');
    await expect(close).toHaveAttribute('aria-label', 'Close your plan');
    await expect(close.locator('.cn-x')).toBeVisible();
    await expect(page.locator('.tp-tl-scrim.is-on')).toBeVisible();
    await expect(page.locator('#tp-tl-expand')).toHaveCount(0);
  });

  test('a day opens as a sidebar beside the calendar, swaps to another day, and closes with the same day, Escape or the cross', async ({ page }) => {
    await toPlan(page);
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    const cell = (z) => page.locator(`#pc .v1-pc-d[data-z="${z}"]:visible`).first();
    const g = () => page.evaluate(() => {
      const s = document.querySelector('#tp-pm'), tl = document.querySelector('#tp-tl'), p = tl.querySelector('.tp-tl-panel').getBoundingClientRect(), r = s.getBoundingClientRect();
      return { open: s.classList.contains('is-open'), side: s.classList.contains('is-side'), right: Math.round(p.right - r.right), top: Math.round(r.top - p.top), w: Math.round(r.width) };
    });
    const zs = await page.locator('#pc .v1-pc-d:visible').evaluateAll((els) => els.map((e) => e.dataset.z));
    const [z1, z2] = [zs[0], zs[zs.length - 1]];
    await cell(z1).click();
    await settled(page);
    let s = await g();
    const first = await page.locator('#tp-pm').innerText();
    expect(s.open && s.side).toBe(true);
    expect(Math.abs(s.right)).toBeLessThanOrEqual(2);
    expect(Math.abs(s.top)).toBeLessThanOrEqual(2);
    expect(s.w).toBe(440);
    // the calendar narrows beside it rather than sitting under it
    const calR = await page.locator('#pc:visible').first().evaluate((e) => e.getBoundingClientRect().right);
    expect(calR).toBeLessThanOrEqual(await page.locator('#tp-pm').evaluate((e) => e.getBoundingClientRect().left));
    // the plan stays usable: another day swaps the sidebar
    await cell(z2).click();
    await settled(page);
    expect((await g()).open).toBe(true);
    expect(await page.locator('#tp-pm').innerText()).not.toBe(first);
    await cell(z2).click();
    await settled(page);
    expect((await g()).open).toBe(false);
    await cell(z2).click();
    await settled(page);
    await page.keyboard.press('Escape');
    await settled(page);
    expect((await g()).open).toBe(false);
    await expect(page.locator('#tp-tl')).toHaveClass(/is-open/);
    await cell(z2).click();
    await settled(page);
    await page.locator('#tp-pm .cn-close:visible').first().click();
    await settled(page);
    expect((await g()).open).toBe(false);
  });

  test('calendar entries carry their names on one line, cut with an ellipsis', async ({ page }) => {
    await toPlan(page);
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    const nm = page.locator('#pc .pc-nm:visible');
    expect(await nm.count()).toBeGreaterThan(0);
    const st = await nm.first().evaluate((e) => { const c = getComputedStyle(e); return { ws: c.whiteSpace, to: c.textOverflow, h: e.getBoundingClientRect().height, lh: parseFloat(c.lineHeight) }; });
    expect(st.ws).toBe('nowrap');
    expect(st.to).toBe('ellipsis');
    expect(st.h).toBeLessThan(st.lh * 1.5);
  });

  test('on a phone the names stay hidden and a day opens as a sheet', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await toPlan(page);
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await expect(page.locator('#pc .pc-nm:visible')).toHaveCount(0);
    await page.locator('#pc .v1-pc-d:visible').first().click();
    await settled(page);
    await expect(page.locator('#tp-pm')).toHaveClass(/is-open/);
    await expect(page.locator('#tp-pm')).not.toHaveClass(/is-side/);
  });
});

// The progress bar (17 Dec 2026, Mopo): once the days are set the closed bar is a box a day, the days and how many are planned,
// and Organise and share your plan. A phone's bar is 124px, so the button clears a phone's rounded corners; desktop keeps 88px on
// one row. The boxes stop at 40px wide for a short stay and shrink to fit the whole tournament; nothing runs off the bar. Open,
// the panel still starts 66px below the bar's top
test.describe('Phase 2: the progress plan bar (17 Dec 2026)', () => {
  for (const [name, size, h] of [['a phone', PHONE, 124], ['desktop', { width: 1440, height: 900 }, 88]]) {
    test(`on ${name} the bar is ${h}px, from a one-day stay to the whole tournament`, async ({ page }) => {
      await page.setViewportSize(size);
      const measure = () => page.locator('#tp-tl').evaluate((tl) => {
        const b = tl.querySelector('.tp-tl-bar').getBoundingClientRect(), r = (sel) => tl.querySelector(sel).getBoundingClientRect();
        const boxes = [...tl.querySelectorAll('.v1-tl-b')].map((e) => e.getBoundingClientRect()), cta = r('.v1-prog-cta'), n = r('.v1-prog-n');
        return { h: Math.round(b.height), n: boxes.length, w: Math.round(boxes[0].width), right: Math.round(boxes[boxes.length - 1].right), barR: Math.round(b.right), ctaGap: Math.round(b.bottom - cta.bottom), ctaL: Math.round(cta.left - b.left), ctaR: Math.round(b.right - cta.right), line: tl.querySelector('.v1-prog-n').textContent, fits: tl.querySelector('.v1-prog-n').scrollWidth <= Math.ceil(n.width) + 1, teams: !!tl.querySelector('.tp-tl-lteams') };
      });
      await toPlanWith(page, ['Wales'], 'Sat 16 Oct', 'Sat 16 Oct');
      await settled(page);
      let m = await measure();
      expect(m.h).toBe(h);
      expect(m.n).toBe(1);
      expect(m.w).toBe(40);
      expect(m.line).toMatch(/^16 Oct \u00b7 Your plan is \d+% full$/);
      expect(m.ctaGap).toBeGreaterThanOrEqual(16);
      if (h === 124) { expect(m.ctaL).toBe(16); expect(m.ctaR).toBe(16); }   // full width on a phone
      await expect(page.locator('#tp-tl-toggle')).toHaveAttribute('aria-label', /^Your plan: 1 match \u00b7 Your plan is \d+% full\. Organise and share your plan$/);
      await toPlanWith(page, ['Wales', 'Fiji', 'Italy', 'France', 'Australia', 'England'], 'Fri 1 Oct', 'Sat 13 Nov');
      await settled(page);
      m = await measure();
      expect(m.n).toBe(44);
      expect(m.right).toBeLessThanOrEqual(m.barR - 16);
      expect(m.fits).toBe(true);
      expect(m.teams).toBe(false);
      await expect(page.locator('.v1-tl-b.is-match').first()).toBeVisible();
      expect(await page.evaluate(() => document.scrollingElement.scrollWidth)).toBe(size.width);
      await page.locator('#tp-tl-toggle').click();
      await settled(page);
      const off = await page.locator('#tp-tl').evaluate((tl) => Math.round(tl.querySelector('.tp-tl-panel').getBoundingClientRect().top - tl.querySelector('.tp-tl-bar').getBoundingClientRect().top));
      expect(off).toBe(66);
    });
  }
});

// Your plan on a phone is a full-screen layer (17 Dec 2026, Mopo): it rises out of the bar over the whole screen, with Back top
// left and no cross or grabber; a day's sheet stacks over it; Back and Escape fold it into the bar, focus back on the bar.
// The desktop plan keeps its cross
test.describe('Phase 2: Your plan full screen on a phone (17 Dec 2026)', () => {
  test('fills the screen with Back, stacks a day over it, and Back or Escape folds it into the bar', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    const r = await page.locator('#tp-tl').evaluate((e) => { const b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.height)]; });
    expect(r).toEqual([0, 844]);
    await expect(page.locator('#tp-tl-back')).toBeVisible();
    await expect(page.locator('#tp-tl-close')).toBeHidden();
    await expect(page.locator('#tp-tl .tp-tl-grab')).toBeHidden();
    await page.locator('#pc .v1-pc-d[data-z="15"]').click();
    await settled(page);
    await expect(page.locator('#tp-pm')).toHaveClass(/is-open/);
    await page.keyboard.press('Escape');
    await settled(page);
    await expect(page.locator('#tp-tl')).toHaveClass(/is-open/);   // Escape on the day closes the day only
    await page.locator('#tp-tl-back').click();
    await settled(page);
    await expect(page.locator('#tp-tl')).not.toHaveClass(/is-open/);
    await expect(page.locator('#tp-tl-toggle')).toBeFocused();
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.keyboard.press('Escape');
    await settled(page);
    await expect(page.locator('#tp-tl')).not.toHaveClass(/is-open/);
    // Desktop: the plan keeps its cross, no Back
    await page.setViewportSize({ width: 1440, height: 900 });
    await settled(page);
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await expect(page.locator('#tp-tl-close')).toBeVisible();
    await expect(page.locator('#tp-tl-back')).toBeHidden();
  });
});

// No toast while the Plan questions are open (4 Dec 2026, asked for): whatever raises one, and one raised on Home goes when they
// come up; once the questions are answered, toasts show again
test.describe('Phase 2: no toasts in the questions', () => {
  test.use({ viewport: PHONE });

  test('a toast from Home goes when the questions open, none shows during them, and they come back after', async ({ page }) => {
    await page.goto(URL);
    const toast = page.locator('.tp-toast');
    const team = page.locator('#tp-phone [data-v1-team]:visible').first();
    await team.scrollIntoViewIfNeeded();
    await team.click();
    await team.click();
    await expect(toast).toBeVisible();   // The page now shows every team.
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await expect(page.locator('#tp-fc')).toBeVisible();
    await expect(toast).toBeHidden();
    await page.evaluate(() => window.tpPicker.toast('A toast raised during the questions.'));
    await expect(toast).toBeHidden();
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await setDays(page, 'Wed 13 Oct', 'Wed 20 Oct');
    await expect(toast).toBeHidden();
    await page.getByRole('button', { name: /^Next/ }).last().click();
    await attendNSW(page);
    await page.getByRole('button', { name: /Next: your stay/ }).click();
    await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
    await expect(toast).toBeHidden();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await expect(page.locator('#v1-board')).toBeAttached();
    await page.evaluate(() => window.tpPicker.toast('A toast after the questions.'));
    await expect(toast).toBeVisible();
  });
});

// 9 Dec 2026 (asked for): after the days, "Which of [teams]' matches are you going to?" Each match is a card that is one toggle
// button. A picked match is one they are at, wherever it is played; one they leave is one they watch in NSW.
test.describe('Phase 2: Your matches, the question after the days', () => {
  const toMatches = async (page, teams, from, to) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    for (const t of teams) await page.locator('.tp-card2:visible', { hasText: new RegExp(t) }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await setDays(page, from, to);
    await page.getByRole('button', { name: /Next: your matches/ }).click();
    await settled(page);
  };
  const finish = async (page) => {
    await page.getByRole('button', { name: /Next: your stay/ }).click();
    await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await expect(page.locator('#v1-board')).toBeAttached();
    await settled(page);
  };
  // 10 Dec 2026 (asked for): on the plan's calendar a knockout round is a diamond, inside a ticket when they are going, and an
  // interstate match they are going to makes its day Away, the word where the plus would sit
  test('the calendar marks knockout rounds with a diamond, in a ticket when going, and says Away on an interstate match day', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await toMatches(page, ['Wales'], 'Thu 7 Oct', 'Sun 31 Oct');
    await page.locator('.tp-ms-c:visible', { hasText: 'Tonga' }).click();            // Wales v Tonga, in Melbourne
    await page.locator('.tp-ms-c:visible', { hasText: 'Quarter-final 4' }).click();
    await finish(page);
    await page.locator('#tp-tl-toggle, .tp-tl-exp').first().click();
    await settled(page);
    const cell = (d) => page.locator(`#pc .v1-pc-d[data-z="${d}"]`);
    await expect(cell(7)).toHaveClass(/is-away/);
    await expect(cell(7).locator('.pc-away')).toHaveText('Away');
    await expect(cell(7).locator('.pc-plus')).toHaveCount(0);
    await expect(cell(29).locator('.pc-ko:not(.pc-ko--go)')).toBeVisible();          // Quarter-final 1: on, not going
    await expect(cell(30).locator('.pc-ko--go')).toBeVisible();                      // Quarter-final 4: going
    await expect(cell(15).locator('.pc-ko')).toHaveCount(0);                         // a pool match keeps its flags
  });

  test('with a team: date order, NSW and interstate both start unpicked; a tap or a key toggles the whole card; Clear all from two', async ({ page }) => {
    await toMatches(page, ['Wales'], 'Fri 1 Oct', 'Sun 17 Oct');
    await expect(page.locator('#tp-fc-h')).toHaveText('Which of Wales’ matches are you going to?');
    await expect(page.locator('#tp-fc-count')).toContainText('Step 3 of 4');
    const cards = page.locator('.tp-ms-c');
    await expect(cards).toHaveCount(3);
    expect(await cards.evaluateAll((bs) => bs.map((b) => b.tagName + ' ' + b.getAttribute('aria-pressed') + ' ' + b.getAttribute('aria-label')))).toEqual([
      'BUTTON false Sat 2 Oct, Wales v Zimbabwe, 12:15pm Adelaide time (12:45pm Sydney time). Played in Adelaide.',
      'BUTTON false Fri 8 Oct, Wales v Tonga, 6:15pm Melbourne and Sydney time. Played in Melbourne.',
      'BUTTON false Sat 16 Oct, England v Wales, 7:45pm Sydney time. Stadium Australia, Sydney Olympic Park.']);
    await cards.nth(2).click();
    await expect(cards.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.tp-ms-clear')).toHaveCount(0);
    await cards.nth(0).click();
    await expect(cards.nth(0)).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.tp-ms-clear')).toBeVisible();
    await cards.nth(1).focus(); await page.keyboard.press('Space');
    await expect(cards.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await expect(cards.nth(1)).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(cards.nth(1)).toHaveAttribute('aria-pressed', 'false');
    await page.locator('.tp-ms-clear').click();
    expect(await cards.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-pressed')))).toEqual(['false', 'false', 'false']);
    await expect(page.locator('.tp-ms-clear')).toHaveCount(0);
    await page.getByRole('button', { name: /Next: your stay/ }).click();   // optional: Next works with none
    await expect(page.locator('#tp-fc-h')).toHaveText('Where are you staying, or thinking of staying?');
  });

  // 14 Dec 2026 (round 2 testing): a Tonga fan in Sydney for a weekend got nothing to pick; the other NSW matches on the days
  // are listed under the line, unpicked, and a pick puts that match on the plan. The sentence follows Tonga, not cheers them on
  test('a team with no NSW match on the days gets the other NSW matches to pick, and the sentence says follow', async ({ page }) => {
    await toMatches(page, ['Tonga'], 'Sat 9 Oct', 'Sun 10 Oct');
    await expect(page.locator('.tp-ms-none')).toContainText('None of Tonga’s');
    await expect(page.locator('#tp-ms-oh')).toHaveText('Other NSW matches on your days');
    const card = page.locator('.tp-ms-c', { hasText: 'New Zealand' });
    await expect(card).toHaveAttribute('aria-pressed', 'false');
    await card.click();
    await expect(card).toHaveAttribute('aria-pressed', 'true');
    await finish(page);
    await expect(page.locator('#v1-nar-s1').first()).toContainText('to follow Tonga');
    await expect(page.locator('#tp-tl-value, .tp-tl-value').first()).toContainText('1 match');
  });

  // 14 Dec 2026 (round 2 testing): Every NSW match sits alongside the teams; it never clears them, and a team never clears it
  test('Every NSW match keeps the teams picked, and lists the other NSW matches on the days', async ({ page }) => {
    await toMatches(page, ['Wales'], 'Fri 1 Oct', 'Sun 17 Oct');
    await expect(page.locator('#tp-ms-oh')).toHaveCount(0);            // Wales play in NSW on these days: nothing extra
    await page.evaluate(() => window.tpPicker.addRugby());
    await settled(page);
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['Wales', 'Every NSW match']);
    expect(await page.evaluate(() => window.tpPicker.rugby())).toBe(false);
    expect(await page.evaluate(() => window.tpPicker.stepOthers().length)).toBeGreaterThan(0);
  });

  test('an interstate match picked is an Away day; an NSW match left gets somewhere to watch it', async ({ page }) => {
    await toMatches(page, ['Wales', 'Australia'], 'Fri 1 Oct', 'Sun 17 Oct');
    await expect(page.locator('#tp-fc-h')).toHaveText('Which of Wales and Australia’s matches are you going to?');
    await page.locator('.tp-ms-c', { hasText: 'Zimbabwe' }).click();
    await expect(page.locator('.tp-ms-c', { hasText: 'England' })).toHaveAttribute('aria-pressed', 'false');
    await finish(page);
    await expect(page.locator('#v1-nar-s1').first()).toContainText('You’re off to Adelaide to see Wales v Zimbabwe around Sat 2 Oct.');
    expect(await page.evaluate(() => window.tpPicker.dayBlocks(1).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim())).toContain('In Adelaide for Wales v Zimbabwe');
  });

  test('later rounds inside the days are listed for anyone, unpicked; a pick puts it on the plan as a match day', async ({ page }) => {
    await toMatches(page, ['Wales'], 'Fri 15 Oct', 'Sun 31 Oct');
    await attendNSW(page);
    const ko = page.locator('.tp-ms-c.is-ko');
    await expect(page.locator('#tp-ms-kh')).toHaveText('Later rounds');
    await expect(ko).toHaveCount(4);
    expect(await ko.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-pressed')))).toEqual(['false', 'false', 'false', 'false']);
    await expect(ko.first()).toHaveAttribute('aria-label', 'Sat 23 Oct, Round of 16 (match 1), 2:15pm Sydney time. Sydney Football Stadium, Moore Park. 2nd Group C v 2nd Group F. Wales could be here if 2nd in Group F.');
    await expect(ko.first().locator('.tp-ms-cb')).toHaveText('Wales could be here if 2nd in Group F');   // 14 Dec 2026
    await ko.first().click();
    await expect(ko.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.tp-ms-clear')).toBeVisible();   // with England v Wales, two picked
    await finish(page);
    await expect(page.locator('#v1-nar-s2').first()).toContainText('here at the same time as the knockout rounds');   // still said once one is picked
    await expect(page.locator('#tp-tl-toggle')).toContainText('2 matches');
  });

  test('no team: nothing starts picked, and the interstate matches wait behind a button', async ({ page }) => {
    await toMatches(page, [], 'Fri 8 Oct', 'Sun 24 Oct');
    await expect(page.locator('#tp-fc-h')).toHaveText('Which matches are you going to?');
    const cards = page.locator('.tp-ms-c');
    expect(await cards.evaluateAll((bs) => bs.every((b) => b.getAttribute('aria-pressed') === 'false' && !b.classList.contains('is-away')))).toBe(true);
    const n = await cards.count();
    const more = page.locator('.tp-ms-more');
    await expect(more).toHaveAttribute('aria-expanded', 'false');
    await more.click();
    await expect(more).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('.tp-ms-c.is-away').first()).toBeVisible();
    await expect(page.locator('#tp-fc .tp-ms-off a, .tp-ms-off a').first()).toHaveText(/Full draw on the official site/);   // 14 Dec 2026
    expect(await cards.count()).toBeGreaterThan(n);
    await more.click();
    await expect(cards).toHaveCount(n);
    await cards.first().click();
    await finish(page);
    await expect(page.locator('#v1-nar-s1').first()).toContainText('for the rugby.');
  });
});

// 12 Dec 2026 (asked for): every idea is its own box, and an idea added from its details takes the days it needs
test.describe('Phase 2: idea boxes, and adding from an idea’s details', () => {
  test.use({ viewport: PHONE });

  test('idea rows have one box; a two-day idea added from its details in the day sheet takes both days and leaves the lists', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Sat 30 Oct', 'Sat 6 Nov');
    const box = (loc) => loc.evaluate((e) => { const s = getComputedStyle(e); return [s.borderTopWidth, s.borderTopStyle, s.borderBottomWidth, s.backgroundColor]; });
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="31"]').click();
    await settled(page);
    const pd = page.locator('#tp-pm .pd');
    const card = await box(pd.locator('.pd-ideas .v1-ir').first());
    expect(card.slice(0, 3)).toEqual(['1px', 'solid', '1px']);
    await pd.locator('.pd-ideas li', { hasText: 'Southern Highlands' }).locator('[data-open]').click();
    await settled(page);
    await page.locator('#tp-pm button:visible', { hasText: /^Add/ }).first().click();
    await settled(page);
    const it = await page.evaluate(() => window.tpPicker.state.added.find((a) => a.id === 'i:syd-southern-highlands'));
    expect(new Set(it.slots.map((x) => x.d)).size).toBe(2);   // both of its days, not one
    await page.locator('#tp-pm [data-pm-back]').click();
    await settled(page);
    await expect(pd.locator('.v1-bd-blocks', { hasText: 'Day 2 of 2' })).toHaveCount(1);
    await expect(pd.locator('.pd-ideas li', { hasText: 'Southern Highlands' })).toHaveCount(0);
  });
});

// 12 Dec 2026, asked for: a free Night had nothing to add. Night ideas (made up, listed in the annotations) go only in a Night
test.describe('Phase 2: ideas for a free Night', () => {
  test.use({ viewport: PHONE });

  test('a daytime match leaves Night free and the day sheet offers Night ideas; Add puts one in the Night', async ({ page }) => {
    await toPlanWith(page, ['Ireland'], 'Sat 2 Oct', 'Wed 6 Oct');   // Ireland v Portugal, Mon 4 Oct 5:15pm: Daytime
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="3"]').click();
    await settled(page);
    const pd = page.locator('#tp-pm .pd');
    await expect(pd.locator('.v1-bd-l')).toHaveCount(0);   // the parts are not named since 17 Dec 2026
    const nights = pd.locator('.pd-ideas li', { hasText: /Quick, evenings only ·/ });
    await expect(nights).toHaveCount(2);
    const id = await nights.first().locator('[data-pd-add]').getAttribute('data-pd-add');
    await nights.first().locator('[data-pd-add]').click();
    await settled(page);
    const it = await page.evaluate((x) => window.tpPicker.state.added.find((a) => a.id === 'i:' + x), id);
    expect(it.slots).toEqual([{ d: 3, b: 'ev' }]);
    // A Night idea stays in the Night: its menu has no Move to Morning or Daytime
    await pd.locator('.v1-bd-card', { hasText: it.title }).locator('[data-bd-more]').click();
    await expect(pd.locator('.v1-bd-menu:not([hidden]) [data-bd-to]')).toHaveCount(0);
  });

  test('a free day offers Night ideas too, and the Night of a match of theirs to watch does not', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Mon 4 Oct', 'Sun 10 Oct');   // Wales v Tonga, Fri 8 Oct 6:15pm, in Melbourne
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="7"]').click();
    await settled(page);
    const pd = page.locator('#tp-pm .pd');
    await expect(pd.locator('.pd-k').first()).toHaveText('Watch day');
    await expect(pd.locator('.pd-ideas li', { hasText: /Quick, evenings only ·/ })).toHaveCount(0);
    await page.keyboard.press('Escape');
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="8"]').click();
    await settled(page);
    await expect(pd.locator('.pd-ideas li', { hasText: /Quick, evenings only ·/ })).toHaveCount(2);
  });
});

// 12 Dec 2026, asked for: two matches to watch on one day put both fan zone offers under the first, so one read twice
test.describe('Phase 2: where to watch, one offer per match', () => {
  test.use({ viewport: PHONE });

  test('two matches to watch on a day: each has its own Watch it at line, under it', async ({ page }) => {
    await toPlanWith(page, ['Fiji', 'Argentina'], 'Fri 8 Oct', 'Tue 12 Oct');   // Sun 10 Oct: Fiji v Canada and Argentina v Spain, both interstate
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="9"]').click();
    await settled(page);
    // Both kick off in Daytime: one block holds the two, each match followed by its own offer
    const pd = page.locator('#tp-pm .pd');
    await expect(pd.locator('.v1-bd-b.is-match')).toHaveCount(1);
    const offers = pd.locator('.v1-bd-b.is-match .v1-fo-l');
    await expect(offers).toHaveCount(2);
    await expect(offers.nth(0)).toContainText('Fiji v Canada');
    await expect(offers.nth(1)).toContainText('Argentina v Spain');
  });

  // 12 Dec 2026, asked for: an empty Night, then the match under a second Night. A match to watch fills its part
  test('a match to watch sits in its part of the day: one heading per part, no empty part beside it', async ({ page }) => {
    await toPlanWith(page, ['Fiji', 'Ireland'], 'Fri 8 Oct', 'Tue 12 Oct');   // Sun 10 Oct: Fiji v Canada 12:45pm, Ireland v Scotland 8:45pm
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="9"]').click();
    await settled(page);
    const pd = page.locator('#tp-pm .pd');
    await pd.locator('[data-pd-add]').first().click();                  // an idea splits the day into its parts
    await settled(page);
    await expect(pd.locator('.v1-bd-b.is-match')).toHaveCount(2);   // each match once, no empty part beside it
    expect(await pd.locator('.v1-bd-free').count()).toBeLessThanOrEqual(1);   // the free time is one line (17 Dec 2026)
    await expect(pd.locator('.v1-bd-b', { hasText: 'Ireland v Scotland' }).locator('.v1-bd-free')).toHaveCount(0);
  });
});

test.describe('Phase 2: the board’s moods on a phone', () => {
  test.use({ viewport: PHONE });

  test('the moods hold one row that scrolls sideways to the screen edge, first one on the margin', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    const row = page.locator('.v1-bo-chips');
    await row.scrollIntoViewIfNeeded();
    const m = await row.evaluate((e) => { const r = e.getBoundingClientRect(), c = [...e.children].map((x) => x.getBoundingClientRect()); return { l: r.left, r: r.right, tops: new Set(c.map((q) => Math.round(q.top))).size, first: c[0].left, sw: e.scrollWidth, cw: e.clientWidth }; });
    expect(m.tops).toBe(1);
    expect(m.l).toBe(0);
    expect(m.r).toBe(390);
    expect(m.first).toBe(16);
    expect(m.sw).toBeGreaterThan(m.cw);
    expect(await page.evaluate(() => document.scrollingElement.scrollWidth)).toBe(390);
  });
});

// 13 Dec 2026, asked for: on a day they watch one of their matches in the daytime, full-day ideas are still offered, with a
// note that it will be tight. Fiji v Canada, Sun 10 Oct 12:45pm, in Adelaide
test.describe('Phase 2: full-day ideas on a daytime watch day', () => {
  test.use({ viewport: PHONE });

  test('are offered with a note that it will be tight, in the day sheet and Choose a day; other days have none', async ({ page }) => {
    await toPlanWith(page, ['Fiji'], 'Fri 8 Oct', 'Tue 12 Oct');
    // Choose a day for a full-day idea: Sun 10 Oct says it will be tight, Mon 11 Oct does not
    await chooseDay(page, 'syd-taronga-mosman');
    await settled(page);
    await page.locator('#tp-pm [data-pc-day="9"]').click();
    await expect(page.locator('#tp-pm [data-pc-day="9"]')).toHaveAttribute('aria-label', /whole day free, but tight/);
    await expect(page.locator('#v1-pc-sum .v1-pc-tight')).toHaveText('It will be tight: Fiji v Canada is on at 12:45pm');
    await page.locator('#tp-pm [data-pc-day="10"]').click();
    await expect(page.locator('#v1-pc-sum .v1-pc-tight')).toHaveCount(0);
    await page.keyboard.press('Escape');
    await settled(page);
    // The day's sheet (Your plan is open under Choose a day): a full-day idea has the note, a half-day one (it fits before the match) does not
    await page.locator('#pc .v1-pc-d[data-z="9"]').click();
    await settled(page);
    const pd = page.locator('#tp-pm .pd');
    await expect(pd.locator('.pd-ideas li', { hasText: /Full day ·/ }).first().locator('.v1-ir-n')).toHaveText('It will be tight: Fiji v Canada is on at 12:45pm');
    await expect(pd.locator('.pd-ideas li', { hasText: /Half day ·/ }).locator('.v1-ir-n')).toHaveCount(0);
  });
});

// 13 Dec 2026, asked for: Map, a third view in the Your plan sheet beside Calendar and List; the map is the page's, lent while
// the view shows. 19 Dec 2026: the days and the map are one list (under the map on a phone), a row opens in place and a second
// tap goes back to All days; a free run opens into a calendar of only its dates, and a picked date shows its ideas on the map;
// a caption on the map names what it shows; the day after an interstate match says it is the way back
test.describe('Phase 2: the plan sheet’s Map view', () => {
  test.use({ viewport: PHONE });

  test('lists the days beside the map, opens a day in place, groups free days as a calendar, shows a date’s ideas, and gives the map back on close', async ({ page }) => {
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await toPlanWith(page, ['Wales', 'Australia'], 'Fri 1 Oct', 'Sun 17 Oct', 'Sydney CBD', async () => { await settled(page); await page.locator('.tp-ms-c', { hasText: 'Zimbabwe' }).click(); });
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('[data-rb-view="map"]').click();
    await settled(page);
    const cap = page.locator('#rb-map .rb-map-cap');
    await expect(page.locator('#rb-map #v1-tm')).toBeVisible();                 // the page's map, lent to the sheet
    await expect(page.locator('#pc')).toBeHidden();
    // Opens on the whole trip: All days pressed, then the planned days and each run of free days as one row
    await expect(page.locator('.rb-it [data-rb-mday="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(cap).toContainText('Your whole trip');
    await expect(page.locator('.rb-it-row')).toHaveCount(9);
    await expect(page.locator('.rb-it-free .rb-it-tile .rb-it-n')).toHaveText(['5', '6', '1']);
    await expect(page.locator('[data-rb-mday="3"]')).toHaveAttribute('aria-label', 'Mon 4 to Fri 8 Oct, 5 free days');
    await expect(page.locator('#rb-map .v1-tm-pin.is-num')).toHaveCount(0);
    await expect(page.locator('#rb-map [data-tm-full]')).toBeHidden();          // no expand: it is already the plan's map
    // Sat 2 Oct, at Wales v Zimbabwe in Adelaide: off the map's edge, with how far; the next day is the way back
    await page.locator('[data-rb-mday="1"]').click();
    await settled(page);
    await expect(page.locator('.rb-it-li.is-on')).toContainText('In Adelaide for Wales v Zimbabwe');
    await expect(page.locator('#rb-map .v1-tm-farl')).toContainText('Adelaide');
    await expect(page.locator('[data-rb-mday="2"]')).toContainText('Back from Adelaide');
    // Sat 9 Oct, New Zealand v Australia at Stadium Australia: opens in place, stop 1, joined from where they stay
    await page.locator('[data-rb-mday="8"]').click();
    await settled(page);
    await expect(page.locator('[data-rb-mday="8"]')).toHaveAttribute('aria-expanded', 'true');
    await expect(cap).toContainText('Sat 9 Oct');
    await expect(page.locator('.rb-it-li.is-on .rb-map-ol li')).toHaveCount(1);
    await expect(page.locator('.rb-map-ol li').first()).toContainText('Stadium Australia');
    await expect(page.locator('.rb-map-ol li').first()).toContainText('New Zealand v Australia, 5:10pm');
    await expect(page.locator('#rb-map .v1-tm-route.is-day')).toHaveCount(1);
    await page.locator('#rb-map .v1-tm-pin.is-num i').first().click();          // opens the stadium over the plan
    await settled(page);
    await expect(page.locator('#tp-pm')).toHaveClass(/is-open/);
    await page.keyboard.press('Escape');
    await settled(page);
    // A second tap goes back to All days
    await page.locator('[data-rb-mday="8"]').click();
    await settled(page);
    await expect(page.locator('[data-rb-mday="all"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-rb-mday="8"]')).toBeFocused();
    await expect(cap).toContainText('Your whole trip');
    // A free run opens into a calendar of only its dates; the map shows where they stay, with no route
    await page.locator('[data-rb-mday="9"]').click();
    await settled(page);
    await expect(cap).toContainText('6 free days');
    await expect(page.locator('.rb-it-li.is-on [data-rb-mpick]')).toHaveCount(6);
    await expect(page.locator('#rb-map .v1-tm-pin.is-num')).toHaveCount(0);
    await expect(page.locator('#rb-map .v1-tm-route.is-day')).toHaveCount(0);
    // A date with ideas: picked, its ideas are pins on the map and a list under the calendar, with no route
    const withIdeas = page.locator('.rb-it-li.is-on .rb-fd.has-ideas').first();
    const d = await withIdeas.getAttribute('data-rb-mpick');
    await withIdeas.click();
    await settled(page);
    await expect(withIdeas).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-rb-mday="9"]')).toHaveAttribute('aria-pressed', 'false');
    const n = await page.locator('.rb-fd-ideas li').count();
    expect(n).toBeGreaterThan(0);
    await expect(page.locator('#rb-map .v1-tm-pin.is-idea[data-pin]')).toHaveCount(n);
    await expect(cap).toContainText(`${n} idea`);
    await expect(page.locator('#rb-map .v1-tm-route.is-day')).toHaveCount(0);
    // Tapped again, back to the whole run
    await page.locator(`[data-rb-mpick="${d}"]`).click();
    await settled(page);
    await expect(page.locator('[data-rb-mday="9"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#rb-map .v1-tm-pin.is-idea[data-pin]')).toHaveCount(0);
    await expect(cap).toContainText('6 free days');
    // Find ideas for this day opens the day's sheet
    await page.locator(`[data-rb-mpick="${d}"]`).click();
    await settled(page);
    await page.locator(`[data-rb-mideas="${d}"]`).click();
    await settled(page);
    await expect(page.locator('#tp-pm .pd')).toBeVisible();
    await page.keyboard.press('Escape');
    await settled(page);
    // Back to Calendar gives the map back to the page; Map again lends it again, on the run it was on
    await page.locator('[data-rb-view="cal"]').click();
    await settled(page);
    await expect(page.locator('#v1-tm-slot #v1-tm')).toBeAttached();
    await page.locator('[data-rb-view="map"]').click();
    await settled(page);
    await expect(page.locator('#rb-map #v1-tm')).toBeVisible();
    await expect(page.locator('[data-rb-mday="9"]')).toHaveAttribute('aria-expanded', 'true');
    // Closing the plan gives it back too, and the page's map still expands
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await expect(page.locator('#v1-tm-slot #v1-tm')).toBeAttached();
    await expect(page.locator('#v1-tm [data-tm-full]')).toBeVisible();
    expect(errs).toEqual([]);
  });
});

// 14 Dec 2026 (round 2 testing): Step 1 without team codes; Step 2 says where its days came from, a tap moves the nearer end,
// the line counts the knockout matches, a key names the dot and matches outside the days are dimmed; Step 4's Staying outside
// of NSW sits under the search
test.describe('Phase 2: the steps after round 2', () => {
  test.use({ viewport: PHONE });
  test('steps 1, 2 and 4', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await expect(page.locator('.tp-card2:visible .tp-card2-code').first()).toBeHidden();
    await expect(page.locator('.tp-grp-h', { hasText: 'Playing elsewhere' })).toBeInViewport();
    await page.locator('.tp-card2:visible', { hasText: /Japan/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await settled(page);
    const sum = page.locator('#tp-ask .v1-cal-sum');
    await expect(sum).toHaveText('2 to 4 Oct · 3 days');   // no match counts as yours until it is picked in step 3 (19 Dec 2026)
    await expect(page.locator('.tp-days-pre')).toHaveText('Filled in around your team’s matches');
    await expect(page.locator('.tp-cal-key')).toContainText('Flags');   // fixtures are visible before attendance is chosen
    await expect(page.locator('.tp-cal-ko')).toHaveCount(0);
    await expect(page.locator('.v1-dm-card', { hasText: 'France v Japan' })).toHaveClass(/is-out/);
    // a tap after the days stretches the nearer end; a tap inside shortens it from the nearer end
    await page.locator('button.tp-cal-d[aria-label^="Sun 24 Oct"]:visible').click();
    await expect(sum).toHaveText('2 to 24 Oct · 23 days, 2 knockout matches in NSW');
    await expect(page.locator('.tp-days-pre')).toHaveCount(0);
    await page.locator('button.tp-cal-d[aria-label^="Sun 10 Oct"]:visible').click();
    await expect(sum).toHaveText('10 to 24 Oct · 15 days, 2 knockout matches in NSW');
    await page.getByRole('button', { name: /Next: your matches/ }).click();
    await page.getByRole('button', { name: /Next: your stay/ }).click();
    const out = page.locator('#tp-ask [data-out][role="checkbox"]');
    await expect(out).toHaveText('Staying outside of NSW');
    await out.click();
    await expect(out).toHaveAttribute('aria-checked', 'true');
    await expect(out).toBeFocused();
    await expect(page.getByRole('button', { name: /See your plan/ })).not.toHaveAttribute('aria-disabled', 'true');
    await out.click();
    await expect(out).toHaveAttribute('aria-checked', 'false');
  });
});

// 14 Dec 2026 (round 2 testing): an away day offers Watching in NSW instead?; an interstate kick-off says the local time with
// Sydney's beside it; the match sheet says Played in Adelaide in words; the day sheet's date is the sheet title size
test.describe('Phase 2: away days after round 2', () => {
  test.use({ viewport: PHONE });
  test('Watching in NSW instead? on the away day, local kick-off, Played in, title size', async ({ page }) => {
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await toPlanWith(page, ['Wales', 'Australia'], 'Fri 1 Oct', 'Sun 17 Oct', 'Sydney CBD', async () => { await settled(page); await page.locator('.tp-ms-c', { hasText: 'Zimbabwe' }).click(); });
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="1"]').click();
    await settled(page);
    const pm = page.locator('#tp-pm');
    await expect(pm.locator('.pd-k').first()).toHaveText('Away day');
    expect(await pm.locator('.cn-bar-title').evaluate((e) => getComputedStyle(e).fontSize)).toBe(await page.evaluate(() => getComputedStyle(document.querySelector('#tp-pm .cn-pp-title')).fontSize));
    // The match sheet: Played in Adelaide in words, the local kick-off
    await pm.locator('.rb-nm--b', { hasText: 'Wales v Zimbabwe' }).click();
    await settled(page);
    await expect(pm.locator('.tp-pm-where')).toHaveText('Played in Adelaide');
    await expect(pm.locator('.tp-tag--away')).toHaveCount(0);
    await expect(pm.locator('.tp-pm-summary')).toContainText('12:15pm Adelaide time (12:45pm Sydney time)');
    await page.keyboard.press('Escape');
    await settled(page);
    // Watching in NSW instead? on the day: it becomes a watch day with where to watch, focus on the match's name
    await pm.locator('[data-instead]').click();
    await settled(page);
    await expect(pm.locator('.pd-k').first()).toHaveText('Watch day');
    await expect(pm.locator('[data-instead]')).toHaveCount(0);
    await expect(pm.locator('.v1-fo')).toContainText('Watch it at');
    await expect(pm.locator('.rb-nm--b', { hasText: 'Wales v Zimbabwe' })).toBeFocused();
    expect(errs).toEqual([]);
  });
});

// 14 Dec 2026 (round 2 testing): Move keeps the part of the day where it can, never puts an idea over an hour away on a match
// night, and says where it went; a two-day idea's toast names both days
test.describe('Phase 2: Move after round 2', () => {
  test.use({ viewport: PHONE });
  test('a far night idea: match nights greyed with the reason, Moved to toast; a two-day idea names both days', async ({ page }) => {
    await toPlanWith(page, ['Italy'], 'Sat 16 Oct', 'Wed 20 Oct', 'Newcastle');
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    await page.locator('#pc .v1-pc-d[data-z="15"]').click();
    await settled(page);
    const pm = page.locator('#tp-pm');
    const far = pm.locator('.pd-ideas li', { hasText: 'Dinner on the harbour at Circular Quay' });
    await far.locator('[data-pd-add]').click();
    await settled(page);
    await pm.locator('[data-open^="move:"]').first().click();
    await settled(page);
    await expect(pm.locator('.v1-pc-far')).toContainText('Not on a match day');
    await expect(pm.locator('[data-mv-day="16"]')).toBeDisabled();
    await expect(pm.locator('[data-mv-day="16"]')).toHaveAttribute('aria-label', 'Sun 17 Oct, too far on a match day');
    await pm.locator('[data-mv-day="17"]').click();
    await pm.locator('[data-mv-ok]').click();
    await settled(page);
    await expect(page.locator('.tp-toast .tp-toast-txt')).toHaveText('Moved to Mon 18 Oct.');   // the day only since 17 Dec 2026
    // A two-day idea from its own sheet: the toast names both days
    const two = pm.locator('.pd-ideas li', { hasText: 'Port Stephens' });
    await two.locator('.v1-ir-t').click();
    await settled(page);
    await pm.locator('[data-pm-add]').click();
    await expect(page.locator('.tp-toast .tp-toast-txt')).toHaveText(/^Port Stephens added to \w+ \d+ and \w+ \d+ Oct\.$/);
    // and the copied plan lists it on both days
    await page.locator('#tp-pm [data-pm-close]').click();
    await settled(page);
    await page.locator('#tp-tl-share').click();
    await page.locator('#tp-ss-copy').click();
    await expect(page.locator('#tp-ss-peek-text')).toContainText(/- \w+ \d+ and \w+ \d+ Oct: Port Stephens/);
  });
});

// 18 Dec 2026 (Mopo): the shortlist's mark is a bookmark. The board's button for an idea is an outline bookmark that fills once saved
// (+ stays where a tap puts a thing straight on the plan, a one-day event); the trip map pins the shortlist with yellow bookmarks
// and its Shortlist switch shows once something is on it, with how many; on desktop the shortlist sits as cards on the map's left,
// each with Put on its best day and Remove, folded away when empty
test.describe('Phase 2, the shortlist on the trip map', () => {
  test('bookmarks on the board and the map, the Shortlist switch, and the cards beside the map on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/wireframes/experimental/frame.html?desktop&reset');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await setDays(page, 'Wed 13 Oct', 'Wed 20 Oct');
    await page.getByRole('button', { name: /^Next/ }).last().click();
    await page.getByRole('button', { name: /Next: your stay/ }).click();
    await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await expect(page.locator('#v1-board')).toBeAttached(); await settled(page);
    const sw = page.locator('[data-tm-sw="pile"]');
    await expect(sw).toBeHidden(); await expect(page.locator('#v1-sl')).toBeHidden();
    await expect(page.locator('[data-tm-sw="fans"]')).toHaveText('Fan zones');
    const b1 = page.locator('[data-bo-plus]').first(), id1 = await b1.getAttribute('data-bo-plus');
    await expect(b1.locator('.tp-ico-bk')).toHaveCount(1);
    await expect(b1.locator('span[aria-hidden="true"]')).toHaveText('');   // no + on a button that saves to the shortlist
    await b1.click(); await settled(page);
    await expect(b1.locator('.tp-ico-bk.is-on')).toHaveCount(1);
    const id2 = await page.locator('[data-bo-plus][aria-pressed="false"]').first().getAttribute('data-bo-plus');
    await page.locator(`[data-bo-plus="${id2}"]`).click(); await settled(page);
    await expect(sw).toBeVisible(); await expect(sw.locator('.v1-tm-swn')).toHaveText('2');
    await expect(page.locator('.v1-tm-pin.is-pile')).not.toHaveCount(0);
    // The cards, left of the map
    await expect(page.locator('#v1-sl .v1-sl-c')).toHaveCount(2);
    const sl = await page.locator('#v1-sl').boundingBox(), map = await page.locator('#v1-tm').boundingBox();
    expect(sl.x + sl.width).toBeLessThanOrEqual(map.x);
    // Hovering a card lifts its bookmark on the map
    await page.locator(`#v1-sl [data-sl="${id1}"]`).hover();
    await expect(page.locator(`.v1-tm-pin[data-pin="pile|${id1}"]`)).toHaveClass(/is-lit/);
    // Put on its best day: off the shortlist, onto the plan, and a toast says the day
    await page.locator(`#v1-sl [data-sl="${id1}"] [data-sl-put]`).click(); await settled(page);
    await expect(page.locator('.tp-toast .tp-toast-txt')).toHaveText(/ on your plan, /);
    await expect(page.locator('#v1-sl .v1-sl-c')).toHaveCount(1);
    await expect(sw.locator('.v1-tm-swn')).toHaveText('1');
    expect(await page.evaluate((i) => window.tpPicker.state.added.some((x) => x.id.startsWith('i:' + i)), id1)).toBe(true);
    // Remove the last: the cards fold away, the switch goes, and focus moves to the map
    await page.locator(`#v1-sl [data-sl="${id2}"] [data-sl-rm]`).click(); await settled(page);
    await expect(page.locator('#v1-sl')).toBeHidden(); await expect(sw).toBeHidden();
    await expect(page.locator('#v1-tm')).toBeFocused();
    await expect(page.locator(`[data-bo-plus="${id2}"]`)).toHaveAttribute('aria-pressed', 'false');
  });

  test('on a phone there are no cards: the bookmarks and the switch only', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await toPlan(page);
    await page.locator('[data-bo-plus]').first().click(); await settled(page);
    await expect(page.locator('[data-tm-sw="pile"]')).toBeVisible();
    await expect(page.locator('#v1-sl')).toBeHidden();
  });
});

test.describe('P06: opening a shared itinerary over an existing plan', () => {
  for (const width of [390, 1440]) {
    test('preview, keep and confirm replacement at ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const path = '/wireframes/experimental/frame.html?phone';
      await page.goto(path);
      const trip = { from: '2027-10-13', to: '2027-10-20', base: 'Sydney CBD', mode: 'visiting' };
      const shared = { p: { picked: ['Wales'], trip, added: [
        { id: 'm:Sat 16 Oct|England v Wales', key: 'Sat 16 Oct|England v Wales', title: 'England v Wales', kind: 'match', day: 'Sat 16 Oct' }
      ] }, f: { step: 'done', filled: true, v: 4, introSeen: true, pre: null } };
      await page.evaluate(record => {
        localStorage.setItem('tp-links-v1', JSON.stringify([{ c: 'abc123', r: record }]));
        localStorage.setItem('tp-pick-v1', JSON.stringify({ ...record.p, picked: ['France'], added: [
          { id: 'kick:kiama', title: 'Kiama', kind: 'kick', day: '' }
        ] }));
        localStorage.setItem('tp-fc-v1', JSON.stringify(record.f));
        localStorage.setItem('tp-liked-v1', JSON.stringify(['syd-byron-bay']));
      }, shared);
      const state = () => page.evaluate(() => ['tp-pick-v1', 'tp-fc-v1', 'tp-liked-v1'].map(k => JSON.parse(localStorage.getItem(k))));
      const link = path + (width === 390 ? '&p=abc123' : '&plan=' + Buffer.from(JSON.stringify(shared)).toString('base64url'));
      const modal = page.locator('#shared-plan');
      await page.goto(link);
      await expect(modal).toContainText('England v Wales');
      const original = await state();
      expect(original[0].added[0].title).toBe('Kiama');
      await modal.getByText('Keep my plan').click();
      await expect(page.locator('#v1-nar-s1').first()).toContainText('France');
      expect(await state()).toEqual(original);
      await page.goto(link);
      await modal.getByText('Use this plan').click();
      await expect(modal.getByText('Keep my plan')).toBeFocused();
      expect(await state()).toEqual(original);
      await page.keyboard.press('Escape');
      await expect(modal).toHaveCount(0);
      expect(await state()).toEqual(original);
      await page.goto(link);
      await modal.getByText('Use this plan').click();
      await modal.getByText('Replace my plan').click();
      await page.waitForURL(/view=plan/);
      await expect(page.locator('#v1-nar-s1').first()).toContainText('Wales');
      const [plan, , shortlist] = await state();
      expect(plan.added.map(item => item.title)).toEqual(['England v Wales']);
      expect(shortlist || []).toEqual([]);
      await expect(modal).toHaveCount(0);
    });
  }
});


test('P82: a fresh browser can start planning from an unavailable short link', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/wireframes/experimental/frame.html?phone&p=abc123');
  const dialog = page.getByRole('dialog', { name: 'We couldn’t open this plan' });
  await expect(dialog.locator('#shared-note')).toHaveText('Ask the person who shared it to send you a copy of their itinerary, or start planning your own trip.');
  await expect(page).not.toHaveURL(/[?&]p=/);
  await dialog.getByRole('button', { name: 'Start my own plan' }).click();
  await expect(page.locator('#tp-fc-h')).toHaveText('Which teams are you following?');
  await page.reload();
  await expect(dialog).toHaveCount(0);
});

test('P46: an unreadable older link offers a way home', async ({ page }) => {
  await page.goto('/wireframes/experimental/frame.html?desktop&plan=bad');
  const dialog = page.getByRole('dialog', { name: 'We couldn’t open this plan' });
  await expect(dialog.locator('#shared-note')).toHaveText('Ask the person who shared it to send you a copy of their itinerary, or start planning your own trip.');
  await dialog.getByRole('button', { name: 'Go to Home' }).click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#tp-home')).toBeVisible();
});

// Catch-up, 24 Dec 2026, for PRs 980 and 983 (24 Dec 2026): step 2's Your matches carousel lists the teams' fixtures
// before any attendance is chosen, those outside the days dimmed
test('step 2 lists the teams\' fixtures before attendance is chosen, those outside the days dimmed', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  for (const team of ['Fiji', 'Ireland']) await page.locator('.tp-card2:visible', { hasText: team }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  const cards = page.locator('.v1-dm-card');
  await expect(cards).toHaveCount(6);
  await expect(cards.locator('.v1-dm-n')).toHaveText(['Fiji v Spain', 'Ireland v Portugal', 'Fiji v Canada', 'Ireland v Scotland', 'Argentina v Fiji', 'Ireland v Uruguay']);
  await expect(page.locator('.v1-dm-card.is-nsw')).toHaveCount(2);
  await expect(page.locator('.v1-dm-card.is-out')).toHaveCount(4);
});

// Catch-up, 24 Dec 2026, for PR 976 (22 Dec 2026): when the plan shows a fixture they aren't going to, a line says the count
// is only the matches they chose; the Map view has its own guidance, so it goes there
test('a fixture shown for reference brings a line saying the count is only chosen matches, in Calendar and List', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await toPlanWith(page, ['Japan'], 'Fri 1 Oct', 'Tue 12 Oct', 'Sydney CBD', async () => {
    await page.locator('#tp-fc-ms [aria-label="Your matches"] .tp-ms-c:not(.is-away)').first().click();   // not going after all
  });
  await page.locator('#tp-tl-toggle').click();
  await settled(page);
  const note = page.locator('.tp-match-context');
  await expect(note).toHaveText('The count only includes matches you’ve chosen to attend. Other fixtures are shown for reference.');
  await expect(note).toBeVisible();
  await page.locator('[data-rb-view="list"]').click();
  await expect(note).toBeVisible();
  await page.locator('[data-rb-view="map"]').click();
  await expect(note).toBeHidden();
});

test('check 14: an unticked match of a followed team stays in the plan for reference, not counted', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await toPlanWith(page, ['Japan'], 'Fri 1 Oct', 'Tue 12 Oct', 'Sydney CBD', async () => {
    await page.locator('#tp-fc-ms [aria-label="Your matches"] .tp-ms-c:not(.is-away)', { hasText: 'Samoa' }).first().click();   // not going after all
  });
  await page.locator('#tp-tl-toggle').click();
  await settled(page);
  // Calendar: the NSW match they aren't going to and the interstate one, both without the ticket outline
  await expect(page.locator('#tp-dc .pc-th--m')).toHaveCount(2);
  await expect(page.locator('#tp-dc .pc-th--m.is-go')).toHaveCount(0);
  await expect(page.locator('#tp-tl')).toContainText('No matches · Your plan is 0% full');
  await expect(page.locator('.tp-match-context')).toBeVisible();
  // List: both on their days
  await page.locator('[data-rb-view="list"]').click();
  await settled(page);
  await expect(page.locator('#tp-dc')).toContainText('Japan v Samoa · 12:15pm');
  await expect(page.locator('#tp-dc')).toContainText('France v Japan');
  // Where to watch: somewhere to watch it
  await expect(page.locator('#tp-watch')).toContainText('Japan v  Samoa');
});

test('P74: dates show NSW fixtures before attendance and keep the rounds after Reset', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  for (const team of ['Fiji', 'Ireland']) await page.locator('.tp-card2:visible', { hasText: team }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  const calendar = page.locator('#tp-ask .tp-cal');
  const double = calendar.locator('[aria-label^="Mon 4 Oct"]');
  await expect(double.locator('img')).toHaveCount(4);
  await expect(calendar.locator('img')).toHaveCount(4);
  await double.hover();
  await expect(calendar.getByRole('tooltip')).toContainText('Ireland v Portugal');
  await setDays(page, 'Sat 23 Oct', 'Sat 13 Nov');
  await expect(calendar.locator('.is-ko[aria-pressed="true"]')).toHaveText([
    '23R16', '24R16', '30QF', '31QF', '5SF', '6SF', '12Bronze', '13Final'
  ]);
  await page.locator('#tp-ask [data-act="clear"]').click();
  await expect(calendar.locator('.is-ko .tp-cal-marks')).toHaveCount(8);
  await expect(calendar.locator('[aria-pressed="true"]')).toHaveCount(0);
});

test('One shortlist keeps Drop Goal saves across reload and places each once', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await toPlan(page);
  await page.evaluate(() => {
    const item = { id: 'kick:the-rocks', kind: 'kick', title: 'The Rocks', day: '', unplaced: true, kick: { place: 'the-rocks' } };
    window.sbPlay.save(item, true, item.id);
    window.sbPlay.save(item, true, item.id);
    window.tpPicker.shortlistToggle('syd-opera-house');
    window.tpPicker.shortlistToggle('syd-bondi-coogee');
  });
  await page.goto('/wireframes/experimental/frame.html?phone&view=plan');
  await page.locator('#tp-tl-toggle').click();
  await expect(page.locator('#tp-tl-wait')).toBeHidden();
  await expect(page.locator('#v1-pile-h')).toHaveText('3 ideas on your shortlist to sort');
  await page.locator('.v1-pile-go').click();
  await expect(page.locator('.v1-so-n')).toHaveText('The Rocks');
  await page.locator('[data-so-put]').click();
  await expect(page.locator('#v1-so-count')).toHaveText('2 left to sort');
  const placed = () => page.evaluate(() => window.tpPicker.state.added.filter(it => it.id === 'kick:the-rocks').map(it => it.day));
  expect(await placed()).toEqual([expect.stringContaining('Oct')]);
  await page.reload();
  await expect.poll(placed).toEqual([expect.stringContaining('Oct')]);
  expect(await page.evaluate(() => window.tpPicker.shortlist().length)).toBe(2);
  // Shrinking the stay to a full match day returns the place to the same queue.
  const back = await page.evaluate(() => {
    const tp = window.tpPicker;
    tp.setTrip({ ...tp.state.trip, from: '2027-10-16', to: '2027-10-16' });
    tp.addItem({ id: 'busy', title: 'Morning tour', kind: 'place', day: 'Sat 16 Oct',
      slots: [{ d: 15, b: 'am' }, { d: 15, b: 'pm' }] }, true);
    return tp.shortlist().filter(x => x.title === 'The Rocks').map(x => x.best);
  });
  expect(back).toEqual([null]);
});

test('One shortlist keeps an out-of-range watch party until removed', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await toPlan(page);
  await page.evaluate(() => {
    const item = { id: 'kick:wp-argentina-darling-harbour', kind: 'kick', title: 'Darling Harbour live site', day: '', unplaced: true };
    window.sbPlay.save(item, true, item.id);
    window.tpPicker.setTrip({ ...window.tpPicker.state.trip });
  });
  await page.locator('#tp-tl-toggle').click();
  await page.locator('.v1-pile-go').click();
  await expect(page.locator('.v1-so-fit')).toContainText('Only on Mon 4 Oct');
  await expect(page.locator('[data-so-put]')).toHaveCount(0);
  await page.locator('[data-so-rm]').click();
  await expect(page.locator('#tp-pm-title')).toHaveText('All sorted');
  expect(await page.evaluate(() => window.tpPicker.state.added.some(it => it.kind === 'kick'))).toBe(false);
});
