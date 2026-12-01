// Experimental (public/wireframes/experimental/frame.html), 30 Nov 2026: the ideas list, Choose a day, the waiting list and the
// full-screen question steps on a phone. Self-contained: it does not use helpers.js, which targets Version 1.
import { test, expect } from '@playwright/test';

const URL = '/wireframes/experimental/frame.html?phone&reset';
const PHONE = { width: 390, height: 844 };

// Questions to the plan page: Wales, 13 to 20 Oct, Sydney CBD
async function toPlan(page) {
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  await page.locator('button:visible', { hasText: /Wales/ }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await page.locator('button.tp-cal-d[aria-label="Wed 13 Oct"]:visible').click();
  await page.locator('button.tp-cal-d[aria-label="Wed 20 Oct"]:visible').click();
  await page.getByRole('button', { name: /^Next/ }).last().click();
  await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
  await page.getByRole('button', { name: /See your plan/ }).click();
  await expect(page.locator('#v1-ideas')).toBeAttached();
}

test.describe('Experimental: question steps on a phone', () => {
  test.use({ viewport: PHONE });

  test('each question is full screen: no header, tab bar or Grid / Fan row, Back top left, teams as a grid', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const phone = page.locator('#tp-phone');
    await expect(phone).toHaveClass(/fc-full/);
    for (const sel of ['.tp-top', '.tp-cap-wrap', '#tp-util']) await expect(phone.locator(sel).first()).toBeHidden();
    await expect(page.locator('#tp-fan2-wrap')).toHaveClass(/is-grid/);
    const back = page.locator('.tp-fc-backbtn:visible');
    await expect(back).toHaveCount(1);
    await expect(back).toHaveAttribute('aria-label', 'Back to Home');
    const box = await back.boundingBox();
    expect(box.x).toBeLessThan(24);
    expect(box.y).toBeLessThan(32);
    // The page cannot be dragged sideways
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('Back on step 1 goes to Home, and Home still shows the fan or the grid it had', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-fc-backbtn[data-fc-home]').click();
    await expect(page.locator('#tp-phone')).toHaveClass(/is-home/);
    await expect(page.locator('.tp-cap-wrap').first()).toBeVisible();
  });

  test('Back from steps 2 and 3 goes to the step before and keeps the pick', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.locator('.tp-fc-top .tp-fc-backbtn[data-fc-go="-1"]').click();
    expect(await page.evaluate(() => window.tpFlowC.step())).toBe('teams');
    await expect(page.locator('.tp-card2[aria-pressed="true"]')).toHaveCount(1);
  });
});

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

// 30 Nov 2026 session: the steps, the opening sentence, the one ideas engine, watch days, no team, the timeline
async function toPlanWith(page, teams, from, to, place = 'Sydney CBD') {
  await page.goto(URL);
  await page.getByText('Plan your 3rd half', { exact: true }).first().click();
  for (const t of teams) await page.locator('.tp-card2:visible', { hasText: new RegExp(t) }).first().click();
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await page.locator(`button.tp-cal-d[aria-label^="${from}"]:visible`).click();
  await page.locator(`button.tp-cal-d[aria-label^="${to}"]:visible`).click();
  await page.getByRole('button', { name: /^Next/ }).last().click();
  await page.getByRole('button', { name: place }).first().click();
  await page.getByRole('button', { name: /See your plan/ }).click();
  await expect(page.locator('#v1-ideas')).toBeAttached();
}

test.describe('Experimental: the question steps (30 Nov 2026)', () => {
  test.use({ viewport: PHONE });

  test('no Skip on any step, no plan bar during the questions, and the step top stays pinned while it scrolls', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const bar = page.locator('#tp-fc-bar');
    await expect(bar).toBeVisible();
    await expect(bar.locator('.tp-fc-count')).toContainText('Step 1 of 3');
    await expect(page.locator('[data-fc-skip]')).toHaveCount(0);
    await expect(page.locator('.tp-fc-why')).toHaveText('No team picked? We’ll add every NSW match in your plan.');
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await expect(page.locator('#tp-tl')).not.toHaveClass(/is-on/);
    await expect(page.locator('[data-fc-skip]')).toHaveCount(0);
    await page.locator('.cn-body').first().evaluate((e) => e.scrollBy(0, 400));
    await expect(bar).toHaveClass(/is-stuck/);
    expect(Math.round((await bar.boundingBox()).y)).toBe(0);
    // Back in the pinned bar works (step 2 back to step 1)
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await bar.locator('.tp-fc-backbtn[data-fc-go="-1"]').click();
    expect(await page.evaluate(() => window.tpFlowC.step())).toBe('teams');
  });

  test('the team grid lays itself out again when its width arrives', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const lefts = () => page.evaluate(() => [...document.querySelectorAll('#tp-fan2 .tp-card2')].slice(0, 4).map((c) => Math.round(c.getBoundingClientRect().left)));
    await page.waitForTimeout(1000);   // the cards deal in
    const before = await lefts();
    await page.evaluate(() => { document.querySelectorAll('#tp-fan2 .tp-card2').forEach((c) => { c.style.left = '0px'; }); document.getElementById('tp-fan2-wrap').style.marginRight = '-12px'; });
    await expect.poll(lefts).not.toEqual([0, 0, 0, 0]);
    expect(new Set(await lefts()).size).toBe(4);
    expect((await lefts())[0]).toBe(before[0]);
  });
});

test.describe('Experimental: the questions on desktop (30 Nov 2026)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('no rail during the questions; the answer column shares the tabs’ centre; the rail is back once the plan opens', async ({ page }) => {
    await page.goto('/wireframes/experimental/frame.html?phone&flow=c&reset');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-card2:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await expect(page.locator('#tp-tl')).not.toHaveClass(/is-on/);
    await page.waitForTimeout(700);   // the push between steps
    const c = (sel) => page.locator(sel + ':visible').first().evaluate((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left + r.width / 2); });
    const pair = await page.evaluate(() => { const a = document.querySelector('#tp-pick > .tp-fc').getBoundingClientRect(), b = document.querySelector('#tp-ask').getBoundingClientRect(); return Math.round((a.left + b.right) / 2); });
    const tabs = await c('#tp-cap'), foot = await c('.tp-fc-foot .tp-fc-nav');
    expect(Math.abs(pair - tabs)).toBeLessThanOrEqual(2);
    expect(Math.abs(foot - tabs)).toBeLessThanOrEqual(2);
    await page.locator('button.tp-cal-d[aria-label^="Wed 13 Oct"]:visible').click();
    await page.locator('button.tp-cal-d[aria-label^="Wed 20 Oct"]:visible').click();
    await page.getByRole('button', { name: /^Next/ }).last().click();
    await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await expect(page.locator('#tp-tl')).toHaveClass(/is-on/);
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
    await page.waitForTimeout(900);   // the sheet rises
    const top0 = await page.locator('#rb-view').evaluate((e) => Math.round(e.getBoundingClientRect().top));
    await page.locator('#rb-track .rb-d[data-z="14"]').click();
    await page.waitForTimeout(600);
    const top1 = await page.locator('#rb-view').evaluate((e) => Math.round(e.getBoundingClientRect().top));
    expect(Math.abs(top1 - top0)).toBeLessThan(40);
    await page.locator('.rb-zb[data-rb-step="-1"]').click(); await page.waitForTimeout(500);
    await page.locator('.rb-zb[data-rb-step="-1"]').click(); await page.waitForTimeout(700);
    const edges = await page.evaluate(() => { const v = document.getElementById('rb-view').getBoundingClientRect(); return [...document.querySelectorAll('.rb-kn > span')].map((s) => { const r = s.getBoundingClientRect(); return r.left >= v.left + 15 && r.right <= v.right - 15; }); });
    expect(edges.length).toBeGreaterThan(0);
    expect(edges.every(Boolean)).toBe(true);
  });

  test('timeline: zooming from the whole tournament to one day and back leaves no day picked', async ({ page }) => {
    await toPlanWith(page, ['Wales'], 'Wed 13 Oct', 'Wed 20 Oct');
    await page.locator('#tp-tl-toggle').click();
    await page.waitForTimeout(900);
    const zoom = async (s) => { await page.locator(`.rb-zb[data-rb-step="${s}"]`).click(); await page.waitForTimeout(700); };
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

// 1 Dec 2026: the sections that render on Home, in order, on a phone and on desktop. The retired sections (the first planner
// sections, All matches and the old Play section) are removed; on desktop two of them had shown while they were only hidden
test.describe('Experimental: Home shows the agreed sections, in order', () => {
  const SHOWN = () => [...document.querySelectorAll('#tp-home > *')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 0)
    .map((el) => el.id || (el.matches('.tp-home-hero') ? 'hero' : el.tagName === 'FOOTER' ? 'footer' : el.className));
  const ORDER = ['hero', 'tp-home-welcome', 'tp-home-reads', 'v1-p-team', 'ex-wm', 'tp-home-kick', 'v1-p-venues', 'v1-p-beyond', 'tp-home-faq',
    'tp-home-share', 'tp-home-news', 'tp-home-glance', 'tp-soc', 'footer'];
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`at ${size.width} wide`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset');
      await expect(page.locator('#ex-wm-list > li').first()).toBeAttached();
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
      await expect(page.locator('#tp-home-plan, #tp-home-where, #tp-all, #tp-kick')).toHaveCount(0);
      await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&team=France');
      await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following France');
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
    });
  }
});

// Where you're staying on a phone (30 Nov 2026): a field that opens a sheet with the search pinned at its top, so people can type
test.describe('Experimental: find a place in a sheet on a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true });
  async function toStay(page) {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-card2:visible', { hasText: /France/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.getByRole('button', { name: /^Next/ }).last().click();
  }

  test('the field opens the sheet with the search focused; typing narrows it; a pick sets the place and closes it', async ({ page }) => {
    await toStay(page);
    await expect(page.locator('#tp-place-sel')).toHaveCount(0);   // no drop-down on step 3 any more
    await page.locator('#tp-place-btn').click();
    await expect(page.locator('#tp-ps')).toHaveClass(/is-open/);
    await expect(page.locator('#tp-ps-find')).toBeFocused();
    await expect(page.locator('#tp-ps-list .tp-ps-h').first()).toHaveText('Sydney area');   // nothing typed: every place, by area
    await page.keyboard.type('parr');
    await expect(page.locator('#tp-ps-list .tp-place-opt')).toHaveText(['Parramatta']);
    await page.locator('#tp-ps-list .tp-place-opt').first().click();
    await expect(page.locator('#tp-ps')).not.toHaveClass(/is-open/);
    expect(await page.evaluate(() => window.tpPicker.state.trip.base)).toBe('Parramatta');
    await expect(page.locator('#tp-place-btn')).toBeFocused();
  });

  test('no match offers Staying outside NSW; Escape and the cross close it and focus goes back to the field', async ({ page }) => {
    await toStay(page);
    await page.locator('#tp-place-btn').click();
    await page.keyboard.type('zzz');
    await expect(page.locator('#tp-ps-list')).toContainText('No NSW place matches');
    await page.keyboard.press('Escape');
    await expect(page.locator('#tp-ps')).not.toHaveClass(/is-open/);
    await expect(page.locator('#tp-place-btn')).toBeFocused();
    await page.locator('#tp-place-btn').click();
    await expect(page.locator('#tp-ps-find')).toHaveValue('');   // a fresh search each time
    await page.locator('#tp-ps [data-stack-close]').click();
    await expect(page.locator('#tp-place-btn')).toBeFocused();
    await page.locator('#tp-place-btn').click();
    await page.keyboard.type('zzz');
    await page.locator('#tp-ps [data-ps-out]').click();
    expect(await page.evaluate(() => window.tpPicker.state.trip.base)).toBe('outside');
  });
});
