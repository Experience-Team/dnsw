// Experimental (public/wireframes/experimental/frame.html), the plan: ideas, Choose a day, the waiting list, the Your plan sheet, the timeline and a second match on a day. Split from experimental.behaviour.spec.js on 2 Dec 2026;
// every test keeps its name. Self-contained: it does not use helpers.js's page set-up, which targets Version 1.
import { test, expect } from '@playwright/test';
import { settled } from './helpers.js';
import { URL, PHONE, toPlan, toPlanWith } from './experimental-helpers.js';

test.describe('Experimental: ideas, Choose a day and the waiting list', () => {
  test.use({ viewport: PHONE });

  test('a card suggests a day, says it can change, and Add places it', async ({ page }) => {
    await toPlan(page);
    const card = page.locator('.v1-ic:not(.v1-ic--trip)').first();
    await expect(card.locator('.v1-ic-goes')).toContainText('Suggested:');
    const later = card.locator('.v1-ic-later');
    await expect(later).toHaveText('You can change this later');
    expect(await later.evaluate((e) => getComputedStyle(e).fontSize)).toBe('14px');
    await card.locator('.tp-add').click();
    await expect(page.locator('.v1-ic:not(.v1-ic--trip)').first()).toHaveClass(/is-done/);
    await expect(page.locator('#tp-tl-toggle')).toContainText('0.5 of');
  });

  test('the day opens a calendar; picking a day and Use this day changes the suggestion', async ({ page }) => {
    await toPlan(page);
    const link = page.locator('.v1-ic:not(.v1-ic--trip) .v1-ic-day').first();
    await link.click();
    const sheet = page.locator('.tp-pm-pick');
    await expect(sheet).toBeVisible();
    // Free days are solid, a match day carries the match mark, nothing is a long list of repeated labels
    await expect(sheet.locator('.v1-pc-d.is-free').first()).toBeVisible();
    await sheet.locator('.v1-pc-d.is-free').nth(2).click();
    await expect(page.locator('#v1-pc-sum')).toContainText('Goes on');
    await page.locator('[data-pc-ok]').click();
    await expect(sheet).toBeHidden();
    await expect(page.locator('.v1-ic:not(.v1-ic--trip) .v1-ic-goes').first()).not.toContainText('Wed afternoon');
    // Focus is back on the day link
    expect(await page.evaluate(() => document.activeElement.classList.contains('v1-ic-day'))).toBe(true);
  });

  test('a busy day is added as an option: it takes no block', async ({ page }) => {
    await toPlan(page);
    await page.locator('.v1-ic:not(.v1-ic--trip) .tp-add').first().click();           // Wed afternoon is now used
    await page.locator('.v1-ic:not(.v1-ic--trip):not(.is-done) .v1-ic-day').first().click();
    await page.locator('.v1-pc-d.is-opt').first().click();
    await expect(page.locator('#v1-pc-sum')).toContainText('as an option');
    await page.locator('[data-pc-ok]').click();
    await page.locator('.v1-ic:not(.v1-ic--trip):not(.is-done) .tp-add').first().click();
    await expect(page.locator('#tp-tl-toggle')).toContainText('0.5 of');   // still one block used
    await expect(page.locator('#tp-tl-toggle')).toContainText('2 added');
  });

  test('the waiting list: the day opens Your plan at the list, and Add to… opens the calendar over it', async ({ page }) => {
    await toPlan(page);
    await page.evaluate(() => ['tp-liked-v1', 'exp:tp-liked-v1', 'exp:flow-c:tp-liked-v1'].forEach((k) => localStorage.setItem(k, JSON.stringify(['syd-opera-house', 'syd-bondi-coogee']))));
    await page.goto('/wireframes/experimental/frame.html?phone');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const rows = page.locator('.v1-lk-row');
    await expect(rows).toHaveCount(2);
    await expect(rows.first().locator('.v1-ic-later')).toHaveText('You can change this later');
    await rows.first().locator('[data-wl-plan]').click();
    await expect(page.locator('#v1-bd-lh')).toBeVisible();
    await page.locator('[data-bd-addto]').first().click();
    await expect(page.locator('.tp-pm-pick')).toBeVisible();
    await expect(page.locator('[data-pc-ok]')).toHaveText('Add to your plan');
    await page.locator('[data-pc-ok]').click();
    await expect(page.locator('.v1-bd-lk')).toHaveCount(1);
  });

  test('reduced motion: a folded card does not animate', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await toPlan(page);
    await page.locator('.v1-ic:not(.v1-ic--trip) .tp-add').first().click();
    const done = page.locator('.v1-ic:not(.v1-ic--trip).is-done').first();
    expect(await done.evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
  });
});

test.describe('Experimental: Your plan sheet', () => {
  test.use({ viewport: PHONE });

  test('the trip card preview and counts line are gone and Share is a neutral button', async ({ page }) => {
    await toPlan(page);
    await page.locator('.v1-ic:not(.v1-ic--trip) .tp-add').first().click();
    await page.locator('#tp-tl-toggle').click();
    await expect(page.locator('#rb-counts')).toHaveCount(0);
    await expect(page.locator('.rb-card-wrap')).toBeHidden();
    const share = page.locator('#tp-tl-share');
    await expect(share).toBeVisible();
    expect(await share.evaluate((e) => getComputedStyle(e).backgroundColor)).not.toBe('rgb(31, 31, 31)');
  });
});

test.describe('Experimental: the plan (30 Nov 2026)', () => {
  test.use({ viewport: PHONE });

  test('the later rounds sit on their own quiet line, named without a comma', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Sat 16 Oct', 'Sun 24 Oct');
    const s1 = page.locator('#v1-nar-s1').first();
    await expect(s1).not.toContainText('Round of 16');
    const later = page.locator('.rb-later-line').first();
    await expect(later).toContainText('Round of 16 (match 1)');
    await expect(later).toContainText('teams to be decided');
  });

  test('ideas: suggestions are spread and dated; the sheet’s Suggest ideas places an add; no “Added to” in the bar', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    const goes = (await page.locator('.v1-ic:not(.v1-ic--trip) .v1-ic-goes').allInnerTexts()).map((t) => t.replace(/:\s*change.*$/s, '').trim());
    expect(goes[0]).toMatch(/Suggested: \w{3} \d{1,2} Oct/);
    expect(new Set(goes).size).toBe(goes.length);   // no two cards suggest the same slot while there is room
    await page.locator('.v1-ic:not(.v1-ic--trip) .tp-add').first().click();
    await expect(page.locator('.tp-toast')).toContainText('added to your plan');
    await expect(page.locator('#tp-tl-value')).not.toContainText('Added to');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#rb-track .rb-d[data-z="13"]').click();   // Thu 14 Oct
    await page.locator('#rb-detail .rb-suggest').click();
    const name = await page.locator('#rb-detail .tp-pc-title').first().innerText();
    await page.locator('#rb-detail .tp-add').first().click();
    await expect(page.locator('#rb-detail .v1-bd-blocks')).toContainText(name);
  });

  test('a match day keeps one travel time; a day with no free block draws no Suggest ideas', async ({ page }) => {
    await toPlanWith(page, ['Wales', 'Fiji', 'Italy'], 'Fri 1 Oct', 'Sat 30 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.locator('#rb-track .rb-d[data-z="15"]').click();   // Sat 16 Oct, England v Wales
    await expect(page.locator('#rb-detail')).not.toContainText('Travel from');
    await expect(page.locator('#rb-detail')).toContainText('min away');
    await page.locator('#rb-track .rb-d[data-z="3"]').click();    // Mon 4 Oct, Fiji v Spain at 2:15pm takes both blocks
    await expect(page.locator('#rb-detail .rb-suggest')).toHaveCount(0);
    expect(await page.evaluate(() => [1, 2, 5, 18].every((d) => window.tpPicker.ideasForDay(d).length > 0))).toBe(true);
  });

  test('a watch day: “Watch day”, the fan zone offer, and once added it takes the blocks around kick-off', async ({ page }) => {
    await toPlanWith(page, ['Wales', 'Fiji', 'Italy'], 'Fri 1 Oct', 'Sat 30 Oct');
    await page.locator('#tp-tl-toggle').click();
    const before = await page.locator('#tp-tl-value').innerText();
    await page.locator('#rb-track .rb-d[data-z="1"]').click();    // Sat 2 Oct, Wales v Zimbabwe in Adelaide
    const det = page.locator('#rb-detail');
    await expect(det).toContainText('Watch day');
    await expect(det).toContainText('Played in Adelaide. Watch it in NSW.');
    await expect(det.locator('.v1-fo')).toContainText('Watch it at');
    await det.locator('.v1-fo .tp-add').click();
    await expect(det.locator('.v1-bd-blocks')).toContainText('Watching Wales v Zimbabwe at');
    expect(await page.locator('#tp-tl-value').innerText()).not.toBe(before);
    await det.locator('.v1-fo .tp-add').click();                  // Remove
    await expect(det.locator('.v1-bd-blocks')).toContainText('Free');
  });

  test('no team: every NSW match in the days is on the plan, counted in the sentence, and a clash is named on the day', async ({ page }) => {
    await toPlanWith(page, [], 'Wed 13 Oct', 'Wed 20 Oct');
    await expect(page.locator('#v1-nar-s1').first()).toContainText('to see 3 NSW matches');
    await expect(page.locator('#tp-tl-toggle')).toContainText('3 matches');
    await expect(page.locator('[data-blk="m16"] .v1-md-clash')).toContainText('Matches in 2 cities');
  });

  test('timeline: a day tap keeps the ribbon in view, zooming picks no day, and later-round names stay inside the margins', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.locator('#tp-tl-toggle').click();
    await settled(page);   // the sheet rises
    const top0 = await page.locator('#rb-view').evaluate((e) => Math.round(e.getBoundingClientRect().top));
    await page.locator('#rb-track .rb-d[data-z="14"]').click();
    await settled(page);
    const top1 = await page.locator('#rb-view').evaluate((e) => Math.round(e.getBoundingClientRect().top));
    expect(Math.abs(top1 - top0)).toBeLessThan(40);
    await page.locator('.rb-zb[data-rb-step="-1"]').click(); await settled(page);
    await page.locator('.rb-zb[data-rb-step="-1"]').click(); await settled(page);
    const edges = await page.evaluate(() => { const v = document.getElementById('rb-view').getBoundingClientRect(); return [...document.querySelectorAll('.rb-kn > span')].map((s) => { const r = s.getBoundingClientRect(); return r.left >= v.left + 15 && r.right <= v.right - 15; }); });
    expect(edges.length).toBeGreaterThan(0);
    expect(edges.every(Boolean)).toBe(true);
  });

  test('timeline: zooming from the whole tournament to one day and back leaves no day picked', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.locator('#tp-tl-toggle').click();
    await settled(page);
    const zoom = async (s) => { await page.locator(`.rb-zb[data-rb-step="${s}"]`).click(); await settled(page); };
    await zoom(-1);
    await expect(page.locator('#rb-track .rb-d.is-sel')).toHaveCount(0);
    await zoom(1); await zoom(1);
    await expect(page.locator('#rb-track .rb-d.is-sel')).toHaveCount(1);   // one day opens on the first match
    await zoom(-1);
    await expect(page.locator('#rb-track .rb-d.is-sel')).toHaveCount(0);
  });
});

// Another NSW match on one of their days (30 Nov 2026): the big screen (B) or a day trip (C), else nothing; the match day as a timeline
test.describe('Experimental: second match on a day, and the match day timeline', () => {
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
    const day = page.locator('section.v1-nar-blk:has(.v1-tl)').first();
    await expect(day.locator('.v1-tl-m').first()).toContainText('Catch it on the big screen at Moore Park Fan Zone before your match');
    await expect(day.locator('.v1-tl-m').first().locator('.tp-add')).toHaveCount(0);   // no Add for the other match
  });

  test('two Sydney matches on one day: an earlier one is the big screen (B) whatever the gap; a later one is not shown', async ({ page }) => {
    await sameDay(page, '12:15pm');
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    expect((await states(page))['England v Wales']).toBe('B');   // was both matches (A), removed 30 Nov 2026
    await expect(page.locator('section.v1-nar-blk:has(.v1-tl)').first()).toContainText('England v Wales is on at 12:15pm in Sydney. Catch it on the big screen');
    await page.unroute('**/experimental/**/concepts-fixtures.js');
    await sameDay(page, '9:00pm');
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    expect((await states(page))['England v Wales']).toBeUndefined();
    await expect(page.locator('section.v1-nar-blk:has(.v1-tl) .v1-ao')).toHaveCount(0);   // no Also on in NSW line (D removed)
  });

  test('a Newcastle match on a free day is a day trip (C), and once that day is taken it is not shown', async ({ page }) => {
    await toPlanWith(page, ['France'], 'Sat 9 Oct', 'Sun 17 Oct');
    expect((await states(page))['Uruguay v Portugal']).toBe('C');
    const trip = page.locator('.v1-ic--trip');
    await expect(trip).toContainText('Day trip to Newcastle for Uruguay v Portugal');
    await expect(trip.locator('.v1-ic-tag')).toHaveText('Full day');
    await trip.locator('.tp-add').click();
    await expect(trip.locator('.tp-add')).toHaveAttribute('aria-pressed', 'true');   // its own trip keeps the card
    await trip.locator('.tp-add').click();
    await page.evaluate(() => window.tpPicker.addItem({ id: 'i:test-half', kind: 'place', idea: 'half', title: 'Test', day: 'Mon 11 Oct', slots: [{ d: 10, b: 'am' }] }));
    await expect.poll(async () => (await states(page))['Uruguay v Portugal']).toBeUndefined();
  });

  test('the timeline: one filled dot at kick-off, an evening reads tonight, a long walk is not walked home', async ({ page }) => {
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    const day = page.locator('section.v1-nar-blk:has(.v1-tl)').first();
    await expect(day.locator('.v1-tl-open')).toContainText('It’s France v Samoa tonight at Sydney Football Stadium');
    await expect(day.locator('.v1-tl-m--ko')).toHaveCount(1);
    await expect(day.locator('.v1-tl-when')).toHaveText(['12:15pm', 'Afternoon', 'From 5pm', 'Kick-off 7:45pm', 'After the match']);
    await expect(day.locator('.v1-tl-m').last()).not.toContainText('Walk back');
    await expect(day.locator('.v1-tl-m').last().locator('[data-open^="go:"]')).toHaveCount(1);
    // places near the stadium: food and things to do, no places to stay
    await day.locator('[data-nar-near]').click();
    await expect(day.locator('.v1-md-tab')).toHaveText(['Food and drink', 'Things to do']);
  });

  test('a kick-off before 3pm reads today, with the build-up first; staying beside the ground walks home', async ({ page }) => {
    await toPlanWith(page, ['Italy'], 'Sat 16 Oct', 'Mon 18 Oct', 'Newcastle');
    const day = page.locator('section.v1-nar-blk:has(.v1-tl)').first();
    await expect(day.locator('.v1-tl-open')).toContainText('today at Newcastle Stadium');
    await expect(day.locator('.v1-tl-when')).toHaveText(['From 10am', 'Kick-off 12:15pm', 'After the match', 'Afternoon and evening']);
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct', 'Moore Park');
    await expect(page.locator('section.v1-nar-blk:has(.v1-tl) .v1-tl-m').last()).toContainText('Walk back to where you’re staying');
  });

  test('without fan zone hours the sentences get plainer and the big screen suggestion goes', async ({ page }) => {
    await toPlanWith(page, ['France'], 'Sat 16 Oct', 'Wed 20 Oct');
    await page.evaluate(() => { (window.v1FanSpots || []).forEach((s) => { s.opens = ''; }); window.tpPicker.render(true); });
    expect((await states(page))['Italy v Georgia']).toBeUndefined();
    const day = page.locator('section.v1-nar-blk:has(.v1-tl)').first();
    await expect(day.locator('.v1-tl-when')).toHaveText(['Afternoon', 'From 5pm', 'Kick-off 7:45pm', 'After the match']);
    await expect(day.locator('.v1-tl-m').last()).not.toContainText('fan zone');
    await expect(day).not.toContainText('Italy v Georgia');   // no Also on in NSW line (D removed)
  });
});
