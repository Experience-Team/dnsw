// Version 2 (Phase 1), Drop goal's team screen and the practice kick.
// Split from v2.behaviour.spec.js on 2 Dec 2026; every test keeps its name. Every test also fails on a console error (helpers.js).
import { test, expect, SIZES, PAGE, settled } from './helpers.js';
import { V2, v2url, frameOf, openGame, kickAt, inGame, seePlaces, score, demoOf, playNow, game, state, pitchClick, WIDE, PHONE, openGameAt, showCard, planBtn, sheet, homeWithPlan } from './v2-helpers.js';

test.describe('Version 2', () => {
  test('No team: the team screen is one tap, then the pitch opens with a practice kick that waits and does not count', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await playNow(page).click();
    const ob = page.locator('#v2-ob');
    await expect(ob.locator('.v2-ob-h')).toHaveText('Who are you kicking for?');
    await expect(ob.locator('.v2-ob-p')).toContainText('No team? Pick the one you’d like to follow.');
    await expect(ob).toHaveClass(/is-pitch/);
    // nothing to press but the cards: no Continue, no Skip
    await expect(ob.locator('.tp-card2')).toHaveCount(24);
    await expect(ob.locator('button:not(.tp-card2):visible')).toHaveCount(0);
    expect(await page.locator('#v2-game').getAttribute('src')).toBeNull();
    await ob.locator('.tp-card2[aria-label="Scotland"]').click();
    await expect(page.locator('#v2-ob-now')).toHaveText('Kicking for Scotland');
    await expect(ob).toBeHidden({ timeout: 3000 });
    // the cards live on the team screen (1 Dec 2026), and the pitch says who is kicking
    expect(await page.evaluate(() => [document.getElementById('tp-picker').parentNode.id, window.v2Picker.state.picked.join()])).toEqual(['v2-ob-teams', 'Scotland']);
    const g = inGame(page);
    await expect(g.locator('#dg-who')).toContainText('Kicking for Scotland');
    await expect.poll(() => game(page).evaluate(() => window.__dg2 && window.__dg2.practice())).toBe('drop');
    const f = game(page);
    // the shared game (2 Dec 2026, Phase 2's 28 Nov playtest changes), with the practice kick in its frame (3 Dec 2026): the banner names the mode and the headline counts the steps
    expect(await state(f)).toMatchObject({ head: 'Step 1 of 2: tap to drop', hint: 'Tap to drop the ball. It will wait for you at the bounce.' });
    await expect(g.locator('#dg-prac')).toBeVisible();
    await expect(g.locator('#dg-prac')).toContainText('Doesn’t count.');
    await expect(g.locator('#dg-skip')).toBeVisible();
    await expect(g.locator('#dg-see')).toBeHidden();
    await expect(g.locator('#dg-say')).toContainText('Practice kick. It doesn’t count.');
    // the ball drops and waits at the bounce, in the KICK zone, for as long as it takes
    await pitchClick(page);
    await f.waitForFunction(() => window.__dg2.phase() === 'wait', null, { timeout: 4000 });
    await expect(g.locator('#dg-head')).toHaveText('Step 2 of 2: tap to kick');
    await expect(g.locator('#dg-say')).toContainText('Tap now to kick.');
    const zone = await f.evaluate(() => { const z = document.getElementById('dg-zone').getBoundingClientRect(), m = document.getElementById('dg-mark').getBoundingClientRect(), c = m.left + m.width / 2; return c > z.left && c < z.right; });
    expect(zone).toBe(true);
    // left waiting, a nudge and never a telling-off: the practice does not say Too late
    await expect(g.locator('#dg-hint')).toHaveText('Still waiting. Tap to kick.', { timeout: 6000 });
    expect((await state(f)).phase).toBe('wait');
    // the kick is the timing, not a goal, and it does not count
    await pitchClick(page);
    await expect(g.locator('#dg-head')).toHaveText('Got it', { timeout: 4000 });
    await expect(g.locator('#dg-hint')).toHaveText('That’s the timing.');
    // the handover: one card says the game starts now, and a click starts it
    await expect(g.locator('#dg-now')).toBeVisible({ timeout: 4000 });
    await expect(g.locator('#dg-now')).toContainText('Now for real');
    await expect(g.locator('#dg-head')).toHaveText('Tap to start');
    await expect(g.locator('#dg-prac')).toBeHidden();
    await page.waitForTimeout(600);   // a click in the card's first half second is never taken
    await pitchClick(page);
    await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 5000 });
    await expect(g.locator('#dg-now')).toBeHidden();
    expect(await state(f)).toMatchObject({ practice: null, goals: 0, place: null, rot: null, head: 'Tap to drop' });
    await expect(g.locator('#dg-result')).toBeHidden();
    await expect(g.locator('#dg-skip')).toBeHidden();
    await expect(g.locator('#dg-see')).toBeHidden();   // in the page it waits for three misses
    // the game carries on as normal: a real kick that misses gets the game's own line, and three in a row offer the places
    for (let k = 0; k < 3; k++) {
      await pitchClick(page);
      await expect(g.locator('#dg-say')).toHaveText('No kick. Tap once to drop, then again as it bounces.', { timeout: 6000 });
      await f.waitForFunction(() => window.__dg2.phase() === 'hold', null, { timeout: 6000 });
      if (k < 2) { await expect(g.locator('#dg-see')).toBeHidden(); await f.evaluate(() => { document.getElementById('dg-say').textContent = ''; }); }
    }
    await expect(g.locator('#dg-see')).toBeVisible();
    await expect(g.locator('#dg-see')).toHaveText('Or see the places');
    // first time only
    await page.locator('#v2-play-close').click();
    await playNow(page).click();
    await expect(page.locator('#v2-play')).toBeVisible();
    await expect(ob).toBeHidden();
    await page.waitForTimeout(400);
    expect((await state(game(page))).practice).toBeNull();
  });

  test('A team picked on Home: no team screen, the practice kick can be skipped, and ? opens How to play, which offers it again', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await page.evaluate(() => { window.v2Picker.pickTeam('Japan'); window.v2Picker.pickTeam('Wales'); });   // two teams, through the picker (the page picks one)
    await playNow(page).click();
    await expect(page.locator('#v2-play')).toBeVisible();
    await expect(page.locator('#v2-ob')).toBeHidden();
    const g = inGame(page);
    // the first team picked kicks
    await expect(g.locator('#dg-who')).toContainText('Kicking for Japan');
    await expect.poll(() => game(page).evaluate(() => window.__dg2 && window.__dg2.practice())).toBe('drop');
    await g.locator('#dg-skip').click();
    expect(await state(game(page))).toMatchObject({ practice: null, phase: 'hold', hint: 'A goal lands on a place near where Japan play.' });
    expect(await page.evaluate(() => localStorage.getItem('v2ob-seen'))).toBe('1');
    // ? beside the cross opens How to play (2 Dec 2026, the shared game), which offers the practice kick
    await page.locator('#v2-play-how').click();
    await expect(g.locator('#dg-how')).toBeVisible();
    await expect(g.locator('#dg-how-h')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(g.locator('#dg-how')).toBeHidden();
    await expect(page.locator('#v2-play-how')).toBeFocused();
    await page.locator('#v2-play-how').click();
    await g.locator('#dg-how-prac').click();
    await expect.poll(() => game(page).evaluate(() => window.__dg2.practice())).toBe('drop');
    await g.locator('#dg-skip').click();
    // closing with the cross during the practice kick leaves it for next time
    await page.evaluate(() => localStorage.removeItem('v2ob-seen'));
    await page.locator('#v2-play-close').click();
    await playNow(page).click();
    await expect.poll(() => game(page).evaluate(() => window.__dg2.practice())).toBe('drop');
    await page.locator('#v2-play-close').click();
    await playNow(page).click();
    await expect.poll(() => game(page).evaluate(() => window.__dg2.practice())).toBe('drop');
  });

  test('Change on the pitch: a tap makes that team the kicker and keeps the others picked on Home', async ({ page }) => {
    const f0 = await openGame(page, 'Japan,Wales');
    expect(f0).toBeTruthy();
    const g = inGame(page), ob = page.locator('#v2-ob');
    await g.locator('#dg-change').click();
    await expect(ob.locator('.v2-ob-h')).toHaveText('Who are you kicking for?');
    await expect(page.locator('#v2-play-how')).toBeHidden();
    // a card already picked: it is chosen, never unpicked
    await ob.locator('.tp-card2[aria-label="Wales"]').click();
    await expect(page.locator('#v2-ob-now')).toHaveText('Kicking for Wales');
    await expect(ob).toBeHidden({ timeout: 3000 });
    expect(await page.evaluate(() => window.v2Picker.state.picked.join())).toBe('Wales,Japan');
    await expect(g.locator('#dg-who')).toContainText('Kicking for Wales');
    await expect.poll(() => game(page).evaluate(() => window.__dg2 && window.__dg2.team())).toBe('Wales');
    // a new team: it kicks, and the two from Home are kept
    await g.locator('#dg-change').click();
    await ob.locator('.tp-card2[aria-label="Scotland"]').click();
    await expect(ob).toBeHidden({ timeout: 3000 });
    expect(await page.evaluate(() => window.v2Picker.state.picked.join())).toBe('Scotland,Wales,Japan');
    await expect.poll(() => game(page).evaluate(() => window.__dg2 && window.__dg2.team())).toBe('Scotland');
    await expect(g.locator('#dg-hint')).toHaveText('A goal lands on somewhere to go in Sydney or NSW.');   // no watch parties in Phase 1 (3 Dec 2026)
    // Home shows all three picked
    await page.locator('#v2-play-close').click();
    await expect(page.locator('#tp-picker .tp-card2[aria-pressed="true"]')).toHaveCount(3);
  });

  test('On a touch phone the game and the practice kick say Tap', async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: SIZES[390] }, hasTouch: true, isMobile: true });
    const page = await ctx.newPage();
    await page.goto(v2url('hifi'));
    await page.evaluate(() => localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: ['Wales'] })));
    await page.reload();
    await playNow(page).tap();
    await expect.poll(() => frameOf(page) && frameOf(page).evaluate(() => window.__dg2 && window.__dg2.practice())).toBe('drop');
    const g = inGame(page);
    await expect(g.locator('#dg-head')).toHaveText('Step 1 of 2: tap to drop');
    await expect(g.locator('#dg-hint')).toHaveText('Tap to drop the ball. It will wait for you at the bounce.');
    await page.touchscreen.tap(195, 460);
    await frameOf(page).waitForFunction(() => window.__dg2.phase() === 'wait', null, { timeout: 4000 });
    await expect(g.locator('#dg-head')).toHaveText('Step 2 of 2: tap to kick');
    await ctx.close();
  });

  // A team is compulsory before playing (January brief, 24 Nov)
  test('A team is compulsory: every way into the game leads to the team screen, even once the practice kick is done', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await page.evaluate(() => localStorage.setItem('v2ob-seen', '1'));
    const ob = page.locator('#v2-ob');
    const routes = {
      'the how-to-play picture': () => page.locator('#v2-demo-hit').click(),
      '?view=kick': () => page.goto(v2url('hifi', 'view=kick')),
    };
    for (const [name, go] of Object.entries(routes)) {
      await go();
      await expect(ob.locator('.v2-ob-h'), name).toHaveText('Who are you kicking for?');
      expect(await page.locator('#v2-game').getAttribute('src'), name).toBeNull();
      if (name !== '?view=kick') await page.locator('#v2-play-close').click();
    }
    // one tap, and straight into the game with no practice kick
    await ob.locator('.tp-card2[aria-label="Scotland"]').click();
    await expect(ob).toBeHidden({ timeout: 3000 });
    await expect.poll(() => frameOf(page) && frameOf(page).evaluate(() => window.__dg2 && window.__dg2.team())).toBe('Scotland');
    expect(await frameOf(page).evaluate(() => window.__dg2.practice())).toBeNull();
  });

  test('Every NSW match is not a choice: it is offered nowhere, and saved from before it counts as no team', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    for (const old of ['Every NSW match', 'Here for the rugby', 'All matches']) {
      await page.evaluate((n) => localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: [n] })), old);
      await page.reload();
      expect(await page.evaluate(() => window.v2Picker.state.picked), old).toEqual([]);
    }
    await expect(page.locator('#tp-home [data-rugby]:visible, #tp-home .tp-rugby-line:visible')).toHaveCount(0);
    await expect(page.locator('#tp-fan2 .tp-card2')).toHaveCount(24);
    await playNow(page).click();
    await expect(page.locator('#v2-ob .v2-ob-h')).toHaveText('Who are you kicking for?');
    await expect(page.locator('#v2-ob [data-rugby]:visible')).toHaveCount(0);
  });

  test('The team screen cannot be dragged sideways on a phone', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    await playNow(page).click();
    await expect(page.locator('#v2-ob')).toBeVisible();
    await expect(page.locator('#v2-ob .tp-card2')).toHaveCount(24);
    await page.evaluate(() => Promise.all(document.getElementById('v2-play').getAnimations({ subtree: true }).map((a) => a.finished.catch(() => {}))));
    const wide = await page.evaluate(() => { const ob = document.getElementById('v2-ob');
      return [ob, ...ob.querySelectorAll('*')].filter((e) => ['auto', 'scroll'].includes(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1)
        .map((e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${e.className} ${e.scrollWidth}>${e.clientWidth}`); });
    expect(wide).toEqual([]);
    // and the screen itself is no wider than the phone
    expect(await page.evaluate(() => { const ob = document.getElementById('v2-ob'); ob.scrollLeft = 50; return ob.scrollLeft; })).toBe(0);
  });
});
