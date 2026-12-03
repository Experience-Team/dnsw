// Version 2 (Phase 1), Drop goal: the kick, the result card, the places and the watch parties.
// Split from v2.behaviour.spec.js on 2 Dec 2026; every test keeps its name. Every test also fails on a console error (helpers.js).
import { test, expect, SIZES, PAGE, settled } from './helpers.js';
import { V2, v2url, frameOf, openGame, kickAt, inGame, seePlaces, score, demoOf, playNow, game, state, pitchClick, WIDE, PHONE, openGameAt, showCard, planBtn, sheet, homeWithPlan } from './v2-helpers.js';

test.describe('Version 2', () => {
  test('Drop goal: the kicker wears the picked team, and with no team the game is not loaded', async ({ page }) => {
    // every kicker has a team (January brief): with none, the game waits behind the team screen
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi', 'view=kick'));
    await expect(page.locator('#v2-ob .v2-ob-h')).toHaveText('Who are you kicking for?');
    expect(await page.locator('#v2-game').getAttribute('src')).toBeNull();
    const f = await openGame(page, 'Wales');
    expect(await f.evaluate(() => window.__dg2.team())).toBe('Wales');
    await expect(page.frameLocator('#v2-game').locator('#dg-table')).toHaveCount(0);   // Phase 1 has no nation table (TABLE, 2 Dec 2026)
  });

  for (const [what, sec, phases, line] of [
    ['on the bounce is a goal', 0.76, ['goal'], /^Goal\. The ball landed in [^.]+\.$/],   // no points: Phase 1 has no table
    ['early goes wide', 0.5, ['miss', 'pass', 'hold'], /Wide, a touch early/],
    ['late falls short', 1.1, ['miss', 'pass', 'hold'], /Short, a touch late/],
  ]) {
    test(`Drop goal: a kick ${what}, and it is announced`, async ({ page }) => {
      const f = await openGame(page, 'Wales');
      await kickAt(f, sec);
      await expect(page.frameLocator('#v2-game').locator('#dg-say')).toHaveText(line, { timeout: 4000 });
      expect(phases).toContain(await f.evaluate(() => window.__dg2.phase()));
      expect(await f.evaluate(() => window.__dg2.goals())).toBe(what.includes('goal') ? 1 : 0);
    });
  }

  // 3 Dec 2026, asked for: the logo sits bottom right, and Invite your mates takes the top row's room, on one line from beside
  // Back to beside How to play, centred on Back's row
  test('Invite your mates to play: on a phone in the page it runs on one line between Back and How to play; the logo is bottom right', async ({ page }) => {
    await openGame(page, 'Wales');
    const g = inGame(page), btn = g.locator('#dg-share');
    await expect(btn).toBeVisible();
    const b = await btn.boundingBox(), back = await page.locator('#v2-play-close').boundingBox(), frame = await page.locator('#v2-game').boundingBox();
    const logo = await g.locator('.dg-logo').boundingBox(), foot = await g.locator('#dg-head').boundingBox();
    expect(b.height).toBe(36);                                                      // one line
    expect(Math.abs((b.y + b.height / 2) - (back.y + back.height / 2))).toBeLessThanOrEqual(1);
    expect(b.x - (back.x + back.width)).toBeGreaterThanOrEqual(12);                 // clear of Back
    expect(b.width).toBeGreaterThan(200);
    await expect(g.locator('#dg-share-t')).toHaveText('Invite your mates to play');
    expect(Math.round(frame.x + frame.width - (logo.x + logo.width))).toBe(16);    // bottom right, 16px in
    expect(Math.round(frame.y + frame.height - (logo.y + logo.height))).toBe(16);
    expect(logo.y).toBeGreaterThanOrEqual(foot.y + foot.height);                    // clear of the foot's words
  });

  test('Drop goal: with reduced motion the result shows straight away', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const f = await openGame(page, 'Wales');
    await kickAt(f, 0.76);
    await expect(page.frameLocator('#v2-game').locator('#dg-say')).toHaveText(/Goal/, { timeout: 1500 });
  });

  test('Drop goal: the kicker is the team picked on Home, kept as Version 2\'s own, and Reset clears it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await page.locator('#v2-p1-pick [data-v2-team="Japan"]').click();   // Phase 1 (29 Nov 2026): one tap on Pick a team
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You\u2019re following Japan');
    expect(await page.evaluate(() => Object.keys(localStorage))).toContain('v2:tp-pick-v1');
    expect(await page.evaluate(() => Object.keys(localStorage))).not.toContain('tp-pick-v1');
    await page.locator('#v2-demo-hit').click();
    await expect(page.locator('#v2-play')).toBeVisible();
    await expect.poll(() => frameOf(page).evaluate(() => window.__dg2 && window.__dg2.team())).toBe('Japan');
    await page.locator('#v2-play-close').click();
    await page.locator('#tp-dev-set').click();
    await Promise.all([page.waitForEvent('load'), page.locator('#tp-reset').click()]);
    await expect(page.locator('.tp-card2[aria-pressed="true"]')).toHaveCount(0);
    // no team again: Play now asks for one
    await page.locator('#v2-demo-hit').click();
    await expect(page.locator('#v2-ob .v2-ob-h')).toHaveText('Who are you kicking for?');
  });

  test('Drop goal: a goal opens the result card with a place where the team plays', async ({ page }) => {
    const f = await openGame(page, 'Wales');                 // Wales play in Sydney only
    await score(page, f);
    const g = inGame(page);
    await expect(g.locator('#dg-result')).toBeVisible();
    await expect(g.locator('.dg-r-kicker')).toHaveText(/The ball landed in/);
    const id = await f.evaluate(() => window.__dg2.place());
    expect(await f.evaluate((i) => window.DG2Places.find((p) => p.id === i).host_city, id)).toBe('sydney');
    await expect(g.locator('#dg-r-fits')).toContainText('England v Wales');
    await expect(g.locator('#dg-r-travel')).toContainText('(estimate)');
    await expect(g.locator('#dg-r-name')).toBeFocused();
  });

  test('Drop goal: Save writes Version 2\'s own saved state, and pressing again removes it', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    await score(page, f);
    const save = inGame(page).locator('#dg-r-save');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await expect(inGame(page).locator('#dg-say')).toHaveText(/added to your plan/);
    const st = await page.evaluate(() => JSON.parse(Storage.prototype.getItem.call(localStorage, 'v2:tp-pick-v1') || 'null'));
    expect(st.added).toHaveLength(1);
    expect(st.added[0]).toMatchObject({ kind: 'kick', unplaced: true, day: '' });
    // Options A to C's saved state is untouched
    expect(await page.evaluate(() => Object.keys(localStorage))).not.toContain('tp-pick-v1');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'false');
    expect(await page.evaluate(() => JSON.parse(Storage.prototype.getItem.call(localStorage, 'v2:tp-pick-v1')).added)).toHaveLength(0);
  });

  test('Drop goal: Kick again goes back to the pitch, and Escape does the same', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    await score(page, f);
    await inGame(page).locator('#dg-r-again').click();
    await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 4000 });
    await expect(inGame(page).locator('#dg-result')).toBeHidden();
    await score(page, f);
    await page.keyboard.press('Escape');
    await expect(inGame(page).locator('#dg-result')).toBeHidden();
  });

  test('Drop goal: See the places opens without playing, the person\'s places first, then all', async ({ page }) => {
    await openGame(page, 'Japan');                         // Japan play in Newcastle only
    const g = inGame(page);
    await seePlaces(page);
    await expect(g.locator('#dg-places')).toBeVisible();
    await expect(g.locator('#dg-pl-mine')).toContainText('Newcastle');
    await expect(g.locator('#dg-pl-body .dg-pl-row')).toHaveCount(5);
    await g.locator('#dg-pl-all').click();
    await expect(g.locator('#dg-pl-body .dg-pl-row')).toHaveCount(10);
    await page.keyboard.press('Escape');
    await expect(g.locator('#dg-places')).toBeHidden();
  });

  test('Drop goal: no place repeats until every place in the set has been shown', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const f = await openGame(page, 'Japan');
    const seen = [];
    for (let i = 0; i < 5; i++) {
      await score(page, f);
      seen.push(await f.evaluate(() => window.__dg2.place()));
      await inGame(page).locator('#dg-r-again').click();
      await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 4000 });
    }
    expect(new Set(seen).size).toBe(5);
  });

  // Places by where the picked teams play (docs/drop-goal-brief.md, Places): the three cases, ten goals each (the fourth,
  // no team, went with the January brief: every kicker has a team)
  for (const [who, team, cities, fitsLine, listHead] of [
    ['a Newcastle team (Japan)', 'Japan', ['newcastle'], /Japan v Samoa/, /Japan’s matches in Newcastle/],
    ['a Sydney team (Wales)', 'Wales', ['sydney'], /England v Wales/, /Wales’s matches in Sydney/],
    ['a team in both cities (Portugal)', 'Portugal', ['sydney', 'newcastle'], /Portugal/, /Portugal’s matches in Sydney and Newcastle/],
  ]) {
    test(`Drop goal places: ${who}`, async ({ page }) => {
      test.setTimeout(90_000);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      const f = await openGame(page, team);
      const got = [];
      for (let i = 0; i < 10; i++) {
        await score(page, f);
        got.push(await f.evaluate(() => {
          const id = window.__dg2.place(), p = window.DG2Places.find((x) => x.id === id);
          return { id, city: p.host_city, fits: document.getElementById('dg-r-fits').textContent };
        }));
        await inGame(page).locator('#dg-r-again').click();
        await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 4000 });
      }
      const inSet = await f.evaluate((c) => window.DG2Places.filter((p) => c.indexOf(p.host_city) > -1).length, cities);
      for (const g of got) { expect(cities).toContain(g.city); expect(g.fits).toMatch(fitsLine); }
      // every place in the set once before any repeat, and never the same place twice in a row
      expect(new Set(got.slice(0, inSet).map((g) => g.id)).size).toBe(Math.min(inSet, got.length));
      for (let i = 1; i < got.length; i++) expect(got[i].id).not.toBe(got[i - 1].id);
      if (cities.length === 2 && team) {
        // the next match's city (Sydney, Mon 4 Oct) comes two for every one at the start of a round
        expect(got.slice(0, 3).map((g) => g.city)).toEqual(['sydney', 'sydney', 'newcastle']);
      }
      await seePlaces(page);
      await expect(inGame(page).locator('#dg-pl-mine')).toHaveText(listHead);
      await expect(inGame(page).locator('#dg-pl-body .dg-pl-row')).toHaveCount(inSet);
      await expect(inGame(page).locator('#dg-pl-all')).toHaveCount(inSet < 10 ? 1 : 0);
    });
  }

  // Accessibility (docs/drop-goal-brief.md): keys and what screen readers hear. Phase 1 has no nation table (TABLE, 2 Dec 2026),
  // so no Share the table and no points; Phase 2's and Experimental's are tested in shared-components.behaviour.spec.js
  test('Drop goal accessibility: keyboard order, the label, and no table or points', async ({ page }) => {
    const f = await openGame(page, 'Portugal');
    const g = inGame(page);
    await expect(g.locator('#dg')).toHaveAttribute('aria-label', /Space or Enter.*then again to kick it as it bounces/);
    await g.locator('#dg').focus();
    await page.keyboard.press('Tab'); await expect(g.locator('#dg-change')).toBeFocused();   // Kicking for Wales · Change comes first
    await page.keyboard.press('Tab'); await expect(g.locator('#dg-share')).toBeFocused();   // Share the game (3 Dec 2026)
    await expect(g.locator('#dg-table')).toHaveCount(0);
    await kickAt(f, 0.76);
    await expect(g.locator('#dg-say')).toHaveText(/^Goal\. The ball landed in [^.]+\.$/, { timeout: 4000 });
    await expect(g.locator('#dg-hint')).not.toContainText('+3');
  });

  test('Drop goal accessibility: Enter plays too', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    await f.evaluate(() => {
      const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', bubbles: true }));
      k(); setTimeout(k, 760);
    });
    await expect(inGame(page).locator('#dg-say')).toHaveText(/Goal/, { timeout: 4000 });
  });

  // Real clicks at a person's pace: a tap that reacts to the bounce (about 0.2s after the ball lands) scores
  for (const gap of [760, 900, 980]) {
    test(`Drop goal: a real click ${gap}ms after the first, reacting to the bounce, scores`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`${V2}?theme=hifi&reset`);
      await page.evaluate(() => { localStorage.setItem('v2ob-seen', '1'); localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: ['Wales'] })); });
      await page.goto(`${V2}?theme=hifi&view=kick`);   // the game, opened over the whole screen
      await expect(page.locator('#v2-play')).toBeVisible();
      const f = page.frame({ url: /drop-goal\/index\.html(?!\?demo)/ }) || (await (await page.waitForSelector('#v2-game')).contentFrame());
      await f.waitForFunction(() => window.__dg2 && window.__dg2.phase() === 'hold');
      const box = await page.locator('#v2-game').boundingBox();
      const x = box.x + box.width / 2, y = box.y + box.height * 0.45;
      await page.mouse.click(x, y);
      await page.waitForTimeout(gap);
      await page.mouse.click(x, y);
      await expect(inGame(page).locator('#dg-say')).toHaveText(/Goal/, { timeout: 4000 });
    });
  }

  // Teaching the two taps (24 Nov, from play-testing on a phone: one tap read as the whole game)
  test('At phone size the game says Tap, even with a mouse (3 Dec 2026)', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    await expect(inGame(page).locator('#dg-head')).toHaveText('Tap to drop');
    expect(await f.evaluate(() => document.documentElement.classList.contains('is-click'))).toBe(false);
  });

  test('Drop goal: the call to act follows the two presses, and one alone says what was missing (Click with a mouse on desktop)', async ({ page }) => {
    const f = await openGameAt(page, 'Wales', WIDE);
    const g = inGame(page);
    await expect(g.locator('#dg-head')).toHaveText('Click to drop');
    // at rest, the line above the bar says what a goal lands on
    await expect(g.locator('#dg-hint')).toHaveText('A goal lands on a place near where Wales play.');
    const seen = await f.evaluate(() => new Promise((res) => {
      const out = new Set(), head = document.getElementById('dg-head');
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
      const t0 = performance.now();
      (function look() { out.add(head.textContent); if (performance.now() - t0 < 1100) requestAnimationFrame(look); else res([...out]); })();
    }));
    expect(seen).toEqual(expect.arrayContaining(['Click to kick', 'Kick now']));
    await expect(g.locator('#dg-say')).toHaveText('No kick. Click once to drop, then again as it bounces.', { timeout: 4000 });
    await expect(g.locator('#dg-head')).toHaveText('Click to drop');
  });

  // Polish pass (24 Nov): the things a person feels, checked with real presses
  test('Drop goal: a press on the pitch leaves no focus ring, and the keyboard brings it back', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    // Focus rings are hidden for now (no-focus-ring.css, 25 Nov, for a video): take that sheet out so the ring itself is still tested
    await f.evaluate(() => document.querySelectorAll('link[href*="no-focus-ring"]').forEach((l) => l.remove()));
    const ring = () => f.evaluate(() => getComputedStyle(document.getElementById('dg')).boxShadow);
    const box = await page.locator('#v2-game').boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.55);
    expect(await ring()).toBe('none');
    await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 5000 });
    await page.keyboard.press('Space');
    expect(await ring()).not.toBe('none');
  });

  test('Drop goal: Save and Saved are one width, and the first save moves nothing in See the places', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    const g = inGame(page);
    await seePlaces(page);
    await expect(g.locator('#dg-pl-count')).toHaveText('Nothing added yet');
    // the layer has finished sliding up, so what is measured is at rest
    await f.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
    const save = g.locator('.dg-pl-row .dg-save').first(), row = g.locator('.dg-pl-row').first();
    const before = [await save.boundingBox(), await row.boundingBox()];
    await save.click();
    await expect(save).toHaveText('Added');
    await expect(g.locator('#dg-pl-plan')).toHaveText('1 added \u00b7 Your plan');   // in the page the count is the way to Your plan
    expect([await save.boundingBox(), await row.boundingBox()]).toEqual(before);
  });

  test('Drop goal: while See the places slides away, a press reaches what is under it', async ({ page }) => {
    await openGame(page, 'Wales');
    const g = inGame(page);
    await seePlaces(page);
    await expect(g.locator('#dg-places')).toBeVisible();
    await g.locator('#dg-pl-close').click();
    // a person's quick second press, on the button the layer was covering: it opens again, whole
    await seePlaces(page);
    await expect(g.locator('#dg-places')).toBeVisible();
    await expect(g.locator('#dg-places')).toHaveCSS('opacity', '1');
    await expect(g.locator('#dg-pl-title')).toBeFocused();
  });

  test('Drop goal: on a wide screen the result stays hidden until a goal', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/wireframes/v2/drop-goal/index.html?theme=hifi');
    await expect(page.locator('#dg-head')).toHaveText(/(tap|click) to drop/i);
    await expect(page.locator('#dg-result')).toBeHidden();
  });

  // The result on phones (24 Nov): the card pushes the field up, and the top is Kick again alone
  test('Drop goal result on a phone: the field is pushed up by the card, and only Kick again is left at the top', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    await kickAt(f, 0.76);
    await f.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 5000 });
    // on its way: the field is still there, moving up, as the card comes up from the bottom
    const mid = await f.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r({
      fieldShown: getComputedStyle(document.getElementById('dg-scene')).visibility === 'visible',
      fieldY: document.getElementById('dg').getBoundingClientRect().top, cardY: document.getElementById('dg-result').getBoundingClientRect().top, h: innerHeight })))));
    expect(mid.fieldShown).toBe(true);
    expect(mid.fieldY).toBeLessThan(0);
    expect(mid.cardY).toBeGreaterThan(0);
    expect(Math.abs(mid.cardY - mid.fieldY - mid.h)).toBeLessThan(2);   // one movement: the card sits right under the field
    await f.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
    const g = inGame(page);
    await expect(g.locator('#dg-r-again')).toBeVisible();
    await expect(g.locator('#dg-r-frame')).toBeHidden();
    const top = await g.locator('.dg-r-pitch').boundingBox(), again = await g.locator('#dg-r-again').boundingBox();
    expect(top.height).toBeLessThanOrEqual(72);
    // How to play steps aside while the card is up (2 Dec 2026, the shared game); Kick again stops short of the corner where it sits
    await expect(page.locator('#v2-play-how')).toBeHidden();
    expect(again.x + again.width).toBeLessThan((await page.locator('#v2-game').boundingBox()).width - 56);
    await g.locator('#dg-r-again').click();
    await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 4000 });
    await expect(g.locator('#dg-result')).toBeHidden();
    await expect(g.locator('#dg-scene')).toBeVisible();
  });

  test('Drop goal result on a wide screen keeps the posts and the framed place beside the card', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/wireframes/v2/drop-goal/index.html?theme=hifi&team=Wales');
    await expect(page.locator('#dg-head')).toHaveText(/(tap|click) to drop/i);
    await page.evaluate(() => { const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
    await page.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 5000 });
    await expect(page.locator('#dg-r-frame')).toBeVisible();
    await expect(page.locator('#dg-r-again')).toBeVisible();
  });

  // January brief, steps 2 to 4: what a goal lands on follows the kicker's team
  test('A team that plays in NSW: a goal lands on a place, with the team\'s next NSW match beside it', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    await score(page, f);
    const g = inGame(page);
    await expect(g.locator('#dg-r-match')).toHaveText('England v Wales · Sat 16 Oct, 7:45pm · Stadium Australia');
    await expect(g.locator('#dg-r-fits')).toContainText('before or after England v Wales');
    await expect(g.locator('#dg-r-travel')).toContainText('(estimate)');
    await expect(g.locator('#dg-r-later')).toBeHidden();
    expect(await f.evaluate(() => !!window.DG2Places.find((p) => p.id === window.__dg2.place()))).toBe(true);
  });

  test('A team with no NSW match: a goal lands on its watch parties, each once before a repeat, on the same card', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const f = await openGame(page, 'Scotland');
    const g = inGame(page), got = [];
    for (let i = 0; i < 4; i++) {
      await score(page, f);
      got.push(await f.evaluate(() => ({ id: window.__dg2.place(), name: document.getElementById('dg-r-name').textContent, fits: document.getElementById('dg-r-fits').textContent,
        travel: document.getElementById('dg-r-travel').textContent, matchRow: !document.getElementById('dg-r-match-row').hidden, later: document.getElementById('dg-r-later').textContent })));
      if (i < 3) { await g.locator('#dg-r-again').click(); await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 4000 }); }
    }
    // both of Scotland's watch parties in each pair of goals, never the same one twice running
    expect(new Set(got.slice(0, 2).map((x) => x.id)).size).toBe(2);
    expect(new Set(got.slice(2).map((x) => x.id)).size).toBe(2);
    for (let i = 1; i < 4; i++) expect(got[i].id).not.toBe(got[i - 1].id);
    for (const x of got) {
      expect(x.id).toMatch(/^wp-scotland-/);
      expect(x.fits).toMatch(/^(Sun 10 Oct: Ireland v Scotland|Sun 17 Oct: Scotland v Portugal)$/);   // the match being screened
      expect(x.travel).toMatch(/, (Sydney|Newcastle)$/);                                           // where it is
      expect(x.matchRow).toBe(false);
      expect(x.later).toBe('If Scotland get through, the later rounds are in NSW.');
    }
    // the same card: photo, The ball landed in, name, Save, tags, description
    await expect(g.locator('.dg-r-kicker')).toHaveText(/The ball landed in/);
    await expect(g.locator('#dg-r-photo [role="img"]')).toBeVisible();
    await expect(g.locator('#dg-r-tags li').first()).toHaveText('Watch party');
    await expect(g.locator('#dg-r-desc')).toContainText('Watch ');
    await g.locator('#dg-r-save').click();
    await expect(g.locator('#dg-r-save')).toHaveText('Added');
    // See the places lists that team's watch parties, and nothing else
    await seePlaces(page, 'dg-r-see');
    await expect(g.locator('#dg-pl-mine')).toHaveText('Where to watch Scotland in NSW');
    await expect(g.locator('#dg-pl-body .dg-pl-row')).toHaveCount(2);
    await expect(g.locator('#dg-pl-all')).toHaveCount(0);
    await expect(g.locator('#dg-pl-body .dg-pl-meta').first()).toContainText('Scotland');
    await expect(g.locator('#dg-pl-body .dg-save[aria-pressed="true"]')).toHaveCount(1);
    await expect(g.locator('#dg-pl-plan')).toHaveText('1 added \u00b7 Your plan');   // in the page the count is the way to Your plan
  });

  test('With several teams picked, the first one decides between places and watch parties', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    let f = await openGame(page, 'Scotland,Wales');
    await score(page, f);
    expect(await f.evaluate(() => window.__dg2.place())).toMatch(/^wp-scotland-/);
    f = await openGame(page, 'Wales,Scotland');
    await score(page, f);
    expect(await f.evaluate(() => !!window.DG2Places.find((p) => p.id === window.__dg2.place()))).toBe(true);
    await expect(inGame(page).locator('#dg-r-match')).toContainText('England v Wales');
  });

  test('Watch party data: every team with no NSW match has one in Sydney and one in Newcastle, tied to a real fixture, all sample', async ({ page }) => {
    await page.goto('/wireframes/v2/drop-goal/index.html?theme=hifi&team=Scotland');
    const got = await page.evaluate(() => {
      const F = window.cnFixtures, P = window.DG2Parties, teams = window.DG2Kit.TEAMS;
      const plays = (t, nsw) => F.some((f) => f.t && f.t.split(' v ').indexOf(t) > -1 && (nsw ? !f.a : true));
      const none = teams.filter((t) => !plays(t, true));
      return {
        none,
        cover: none.map((t) => ['sydney', 'newcastle'].map((c) => P.filter((p) => p.team === t && p.host_city === c).length)),
        forNswTeams: P.filter((p) => none.indexOf(p.team) < 0).length,
        badMatch: P.filter((p) => !F.some((f) => f.d === p.match.d && f.t === p.match.t && f.t.split(' v ').indexOf(p.team) > -1)).map((p) => p.id),
        notSample: P.filter((p) => !p.sample).length,
        ids: new Set(P.map((p) => p.id)).size === P.length,
      };
    });
    expect(got.none).toEqual(['Argentina', 'Canada', 'Chile', 'Hong Kong China', 'Scotland', 'South Africa', 'Tonga', 'USA', 'Zimbabwe']);
    for (const c of got.cover) { expect(c[0]).toBeGreaterThanOrEqual(1); expect(c[1]).toBeGreaterThanOrEqual(1); }
    expect([got.forNswTeams, got.badMatch, got.notSample, got.ids]).toEqual([0, [], 0, true]);
    // with Annotations on, the watch party's own fields show as sample
    await page.evaluate(() => { document.documentElement.classList.add('has-notes'); const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
    await page.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 5000 });
    expect(await page.evaluate(() => ['dg-r-name', 'dg-r-desc', 'dg-r-fits', 'dg-r-travel'].map((id) => document.getElementById(id).classList.contains('dg-sample')))).toEqual([true, true, true, true]);
  });

  test('Closing the game with a result card up puts the card away: Play now opens on the pitch', async ({ page }) => {
    const f = await openGameAt(page, 'Wales', WIDE);
    await score(page, f);
    await expect(inGame(page).locator('#dg-result')).toBeVisible();
    await page.locator('#v2-play-close').click();
    await expect(page.locator('#v2-play')).toBeHidden();
    await playNow(page).click();
    await expect(page.locator('#v2-play')).toBeVisible();
    await expect(inGame(page).locator('#dg-result')).toBeHidden();
    expect(await f.evaluate(() => [window.__dg2.phase(), window.__dg2.goals()])).toEqual(['hold', 1]);   // the goal still counts
    await expect(inGame(page).locator('#dg-head')).toHaveText('Click to drop');
  });

  test('The game is left with Back, top left, with How to play top right', async ({ page }) => {
    await openGame(page, 'Wales');
    const back = page.locator('#v2-play-close'), how = page.locator('#v2-play-how');
    await expect(back).toHaveText('Back');
    await expect(back).toHaveAccessibleName('Back to Home');
    const layer = await page.locator('#v2-play').boundingBox(), b = await back.boundingBox(), h = await how.boundingBox();
    expect(b.x - layer.x).toBeLessThan(100);
    expect(layer.x + layer.width - (h.x + h.width)).toBeLessThan(100);
    expect(b.x + b.width).toBeLessThan(h.x);
    await back.click();
    await expect(page.locator('#v2-play')).toBeHidden();
    await expect(page.locator('#tp-home')).toBeVisible();
  });

  test('Result card on a phone: Back steps aside for Kick again, and there is no close cross', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    await score(page, f);
    const g = inGame(page), back = page.locator('#v2-play-close');
    await expect(g.locator('#dg-result')).toBeVisible();
    await expect(back).toBeHidden();
    await expect(g.locator('#dg-result .dg-close')).toHaveCount(0);   // removed 3 Dec 2026: Kick again is the way back
    await g.locator('#dg-r-again').click();
    await expect(g.locator('#dg-result')).toBeHidden();
    await expect(back).toBeVisible();
    expect(await f.evaluate(() => window.__dg2.phase())).not.toBe('result');
  });

  test('Result card on desktop has no cross of its own, and Back stays', async ({ page }) => {
    const f = await openGameAt(page, 'Wales', WIDE);
    await score(page, f);
    await expect(inGame(page).locator('#dg-result')).toBeVisible();
    await expect(inGame(page).locator('#dg-result .dg-close')).toHaveCount(0);
    await expect(page.locator('#v2-play-close')).toBeVisible();
  });

  test('Practice kick: the team line and How to play wait until it is over, and a click before the bounce says Too soon', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    await page.evaluate(() => localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: ['Wales'] })));
    await page.reload();
    await playNow(page).click();
    await expect.poll(() => game(page) && game(page).evaluate(() => window.__dg2 && window.__dg2.practice())).toBe('drop');
    const g = inGame(page), f = game(page);
    await expect(g.locator('#dg-skip')).toBeVisible();
    await expect(g.locator('#dg-table')).toHaveCount(0);
    await expect(g.locator('#dg-who')).toBeHidden();
    await expect(page.locator('#v2-play-how')).toBeHidden();
    // a second click while the ball is still falling
    await pitchClick(page);
    await expect.poll(() => f.evaluate(() => window.__dg2.practice())).toBe('falling');
    await page.waitForTimeout(200);   // about as fast as a person presses twice
    expect(await f.evaluate(() => window.__dg2.practice())).toBe('falling');
    await pitchClick(page);
    await expect(g.locator('#dg-hint')).toHaveText('Too soon. Wait for the bounce, then tap.');
    await expect(g.locator('#dg-say')).toHaveText('Too soon. Wait for the bounce, then tap.');
    expect(await f.evaluate(() => window.__dg2.practice())).toBe('falling');   // it is not a kick
    await g.locator('#dg-skip').click();
    await expect(g.locator('#dg-table')).toHaveCount(0);
    await expect(g.locator('#dg-who')).toBeVisible();
    await expect(page.locator('#v2-play-how')).toBeVisible();
    await expect(g.locator('#dg-skip')).toBeHidden();
  });

  test('See the places is not offered in the page\'s game, on the pitch or on a card', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    const g = inGame(page);
    await expect(g.locator('#dg-see')).toBeHidden();
    await showCard(f, 'the-rocks', 'Wales');
    await expect(g.locator('#dg-result')).toBeVisible();
    await expect(g.locator('#dg-r-see')).toBeHidden();
  });

  test('The caption above the bar is typed out, with the whole line there from the start; a line the next tap is timed against shows at once', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    const line = 'Now tap again as it bounces.';
    // the click to drop: the next click is timed against this line, so it shows in full at once (28 Nov 2026; typed, it
    // finished after the ball had landed)
    const first = await f.evaluate(() => new Promise((r) => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
      setTimeout(() => { const h = document.getElementById('dg-hint'); r({ rest: !!h.querySelector('.dg-hint-rest'), text: h.textContent }); }, 40);
    }));
    expect(first).toEqual({ rest: false, text: line });
    // any other line is typed out, and reads in full to code and screen readers from the start
    await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 6000 });
    const typed = await f.evaluate(() => new Promise((r) => {
      const h = document.getElementById('dg-hint'), full = h.textContent;
      window.__dgRetype();
      setTimeout(() => { const rest = h.querySelector('.dg-hint-rest'); r({ full, rest: !!rest, left: rest ? rest.textContent.length : 0, text: h.textContent }); }, 40);
    }));
    expect(typed.full.length).toBeGreaterThan(0);
    expect(typed.rest).toBe(true);
    expect(typed.left).toBeGreaterThan(0);
    expect(typed.text).toBe(typed.full);
    await f.waitForFunction((l) => { const h = document.getElementById('dg-hint'); return !h.querySelector('.dg-hint-rest') && h.textContent === l; }, typed.full, { timeout: 3000, polling: 'raf' });
  });

  test('The caption above the bar: with reduced motion it is never typed', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const f = await openGame(page, 'Wales');
    const got = await f.evaluate(() => new Promise((r) => {
      const h = document.getElementById('dg-hint'); let typed = false;
      new MutationObserver(() => { if (h.querySelector('.dg-hint-rest, .dg-hint-caret')) typed = true; }).observe(h, { childList: true, subtree: true, characterData: true });
      document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
      const at0 = h.textContent;
      setTimeout(() => r({ typed, at0, later: h.textContent }), 500);
    }));
    expect(got).toEqual({ typed: false, at0: 'Now tap again as it bounces.', later: 'Now tap again as it bounces.' });
  });

  test('Goal reveal: every place and watch party has a picture, a closest match marked stand-in where there is none', async ({ page }) => {
    const f = await openGame(page, 'Wales');
    const g = inGame(page);
    // Every result has a picture (3 Dec 2026, asked for; DGFILL, off in Phase 2, which keeps the poster)
    expect(await f.evaluate(() => [...window.DG2Places, ...window.DG2Parties].filter((p) => !p.image).map((p) => p.id))).toEqual([]);
    for (const [id, name, stand] of [['hunter-valley', 'Hunter Valley', true], ['newcastle-baths', null, false]]) {
      await showCard(f, id, 'Wales');
      await expect(g.locator('#dg-r-photo .dg-poster')).toHaveCount(0);
      await expect(g.locator('#dg-r-photo img')).toBeVisible();
      expect(await g.locator('#dg-r-photo img').evaluate((i) => i.decode().then(() => i.naturalWidth > 0))).toBe(true);
      const label = (stand ? 'Stand-in picture for ' : 'Picture of ') + (name || await f.evaluate((i) => window.DG2Places.find((p) => p.id === i).name, id));
      await expect(g.locator('#dg-r-photo .dg-r-img')).toHaveAttribute('aria-label', label);
    }
    // Every picture the data names loads
    const bad = await f.evaluate(() => Promise.all([...new Set([...window.DG2Places, ...window.DG2Parties].map((p) => p.image))].map((src) => new Promise((r) => { const i = new Image(); i.onload = () => r(null); i.onerror = () => r(src); i.src = '../../assets/images/' + src; }))));
    expect(bad.filter(Boolean)).toEqual([]);
  });
});
