// Version 2 (Phase 1), Home: its sections, the header, the Play section's picture (the way into the game), How to play and Pick a team.
// Split from v2.behaviour.spec.js on 2 Dec 2026; every test keeps its name. Every test also fails on a console error (helpers.js).
import { test, expect, SIZES, settled } from './helpers.js';
import { V2, v2url, frameOf, openGame, kickAt, inGame, seePlaces, score, demoOf, playNow, game, state, pitchClick, WIDE, PHONE, openGameAt, showCard, planBtn, sheet, homeWithPlan } from './v2-helpers.js';

test.describe('Version 2', () => {
  // Home, the menu and the full-screen game (24 Nov)
  test('Home is brought in: its sections show, and the old planner is gone (removed 2 Dec 2026)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    for (const id of ['tp-home-reads', 'v2-p1-team', 'v2-wm', 'tp-home-kick', 'v2-p1-beyond', 'tp-home-faq', 'tp-home-share', 'tp-home-news', 'tp-home-glance']) await expect(page.locator('#' + id)).toBeVisible();
    await expect(page.locator('#tp-home-plan, #tp-home-where, #v2-p1-venues')).toHaveCount(0);   // retired sections are removed, not hidden (1 Dec 2026)
    await expect(page.locator('#tp-fan2 .tp-card2')).toHaveCount(24);   // the picker's own hand is still built, and the page reads its state
    await expect(page.locator('#v2-play')).toBeHidden();
    await page.locator('#v2-p1-pick [data-v2-team="Wales"]').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You\u2019re following Wales');
    // the old planner is removed, not hidden: its bar, sheets and scripts are not on the page
    await expect(page.locator('#tp-tl, #tp-pick, #tp-all, #tp-watch, #tp-third, #tp-plan, #tp-ss, #tp-ts, #tp-at, #tp-cc, #tp-ph, #tp-kbd, #tp-skip, #tp-home-go')).toHaveCount(0);
    expect(await page.evaluate(() => [...document.scripts].map((x) => x.src).filter((u) => /v2-(third-half|map|plan)\.js/.test(u)))).toEqual([]);
  });

  test('Screen readers hear a pick: the live region is outside anything hidden (2 Dec 2026)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    // it sat inside the hidden planner, so nothing was heard; now it is the phone's own
    expect(await page.locator('#tp-live').evaluate((e) => e.parentElement.id)).toBe('tp-phone');
    await page.locator('#v2-p1-pick [data-v2-team="France"]').click();
    await expect(page.locator('#tp-live')).toHaveText(/^France picked/);
    await expect(page.locator('#tp-live')).toMatchAriaSnapshot('- status: /France picked/');
  });

  test('The Sections menu is gone from Phase 1 (removed 1 Dec 2026), and the game is reached from Home without it', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await expect(page.locator('#v2-menu-btn, #v2-menu')).toHaveCount(0);
    await playNow(page).click();                                   // the game opens from Home's how-to-play picture
    await expect(page.locator('#v2-play')).toBeVisible();
    await page.locator('#v2-play-close').click();
    await expect(page.locator('#v2-play')).toBeHidden();
  });

  test('The how-to-play picture opens the game over the whole screen, and the cross, Escape and Back each close it where the person was', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    const play = page.locator('#v2-demo-hit'), layer = page.locator('#v2-play'), body = page.locator('#tp-phone .cn-body');
    await play.scrollIntoViewIfNeeded();
    const y = await body.evaluate((e) => e.scrollTop), at = (await play.boundingBox()).y;
    for (const leave of [() => page.locator('#v2-play-close').click(), () => page.keyboard.press('Escape'), () => page.goBack()]) {
      await play.click();
      await expect(layer).toBeVisible();
      // it covers the phone edge to edge, and the page behind steps back
      await page.evaluate(() => Promise.all(document.getElementById('v2-play').getAnimations().map((x) => x.finished.catch(() => {}))));
      expect(await layer.boundingBox()).toEqual(await page.locator('#tp-phone').boundingBox());
      expect(await body.evaluate((e) => e.inert)).toBe(true);
      // no team is picked, so it opens on the team screen, with Home's cards lent to it
      await expect(page.locator('#v2-ob .tp-card2')).toHaveCount(24);
      await leave();
      await expect(layer).toBeHidden();
      await expect(play).toBeFocused();
      expect(await body.evaluate((e) => e.inert)).toBe(false);
      // what the person was looking at has not moved, at once and once Home has settled
      expect(Math.abs((await play.boundingBox()).y - at)).toBeLessThan(1);
      await expect.poll(() => body.evaluate((e) => e.scrollTop)).toBe(y);
      expect(Math.abs((await play.boundingBox()).y - at)).toBeLessThan(1);
      expect(page.url()).toContain('prototype-pick-your-team-v2-frame.html');
    }
  });

  test('In the game, See the places takes the cross\'s corner, and a save survives a pick made afterwards', async ({ page }) => {
    const f = await openGame(page, 'Japan');
    const g = inGame(page);
    await seePlaces(page);
    await expect(page.locator('#v2-play-close')).toBeHidden();
    await g.locator('.dg-pl-row .dg-save').first().click();
    await g.locator('#dg-pl-close').click();
    await expect(page.locator('#v2-play-close')).toBeVisible();
    await page.locator('#v2-play-close').click();
    await expect(page.locator('#v2-play')).toBeHidden();
    await page.evaluate(() => window.v2Picker.pickTeam('Wales'));   // the page picks one team; the picker and the game still take several
    await expect.poll(() => page.evaluate(() => { const r = JSON.parse(localStorage.getItem('tp-pick-v1')); return [r.picked.join(), r.added.filter((x) => x.kind === 'kick').length]; })).toEqual(['Japan,Wales', 1]);
    expect(f).toBeTruthy();
  });

  test('How to play: the snippet plays once each time it comes into view, and on a mouse moving onto it, and it changes nothing', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await expect(page.locator('.v2-demo-how')).toHaveText('How to play: tap to drop the ball, then tap again as it bounces.');   // at phone size, even with a mouse (3 Dec 2026)
    const d = demoOf(page);
    await expect(page.locator('#v2-demo-replay')).toHaveCount(0);   // no Replay button: after a game it read as replay the game
    // out of view: nothing has played
    await page.waitForTimeout(1500);
    expect(await d.evaluate(() => [window.__dg2.phase(), window.__dgDemo.playing()])).toEqual(['hold', false]);
    await page.locator('#v2-demo').scrollIntoViewIfNeeded();
    // nothing in it can be pressed or read out: the line under it says it in words
    await expect(page.locator('#v2-demo-frame')).toHaveAttribute('aria-hidden', 'true');
    for (const ph of ['drop', 'goal', 'hold']) await d.waitForFunction((x) => window.__dg2.phase() === x, ph, { timeout: 8000 });
    // once: it rests on Tap to drop and does not start again
    await page.waitForTimeout(3000);
    expect(await d.evaluate(() => [window.__dg2.phase(), document.getElementById('dg-head').textContent])).toEqual(['hold', 'Tap to drop']);   // at phone size, even with a mouse
    // scrolling away and back plays it once more
    await page.locator('#tp-home-reads').scrollIntoViewIfNeeded(); await page.locator('#v2-demo').scrollIntoViewIfNeeded();
    for (const ph of ['goal', 'hold']) await d.waitForFunction((x) => window.__dg2.phase() === x, ph, { timeout: 8000 });
    // and so does moving the mouse onto it
    await page.mouse.move(5, 5); await page.locator('#v2-demo').hover();
    await d.waitForFunction(() => window.__dg2.phase() === 'goal', null, { timeout: 8000 });
    // no save, no place used up, nothing said
    expect(await d.evaluate(() => [window.__dg2.goals(), document.getElementById('dg-say').textContent, sessionStorage.getItem('v2:dg-rotation')])).toEqual([0, '', null]);
    // a press on the picture opens the game, and the snippet goes back to rest
    await page.locator('#v2-demo-hit').click();
    await expect(page.locator('#v2-play')).toBeVisible();
    await expect.poll(() => d.evaluate(() => window.__dg2.phase())).toBe('hold');
    await page.locator('#v2-play-close').click();
    await expect(page.locator('#v2-demo-hit')).toBeFocused();
  });

  test('How to play: with reduced motion the snippet stays still', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await page.locator('#v2-demo').scrollIntoViewIfNeeded();
    await page.waitForTimeout(2500);
    expect(await demoOf(page).evaluate(() => window.__dg2.phase())).toBe('hold');
  });

  test('Home\'s how-to-play animation wears a team: the picked one, or Australia before anyone has picked', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url('hifi'));
    await expect(page.locator('#v2-demo-frame')).toHaveAttribute('src', /\?demo&team=Australia$/);
    await page.evaluate(() => localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: ['Japan', 'Wales'] })));
    await page.reload();
    await expect(page.locator('#v2-demo-frame')).toHaveAttribute('src', /\?demo&team=Japan$/);
  });

  test('Home runs hero, welcome, reads, Pick a team, map, Play, regions, questions, At a glance, social, then share and updates above the footer (2 Dec 2026); on a phone At a glance is a carousel with a dot per card', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    const tops = await page.evaluate(() => ['.tp-home-hero', '#tp-home-welcome', '#tp-home-reads', '#v2-p1-team', '#v2-wm', '#tp-home-kick', '#v2-p1-beyond', '#tp-home-faq', '#tp-home-glance', '#v2-soc', '#tp-home-share', '#tp-home-news', '.tp-home-foot']
      .map((s) => Math.round(document.querySelector('#tp-home ' + s).getBoundingClientRect().top)));
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    expect(new Set(tops).size).toBe(tops.length);
    // the row scrolls sideways, and nothing else does
    const row = page.locator('#tp-home-glance .tp-gl'), dots = page.locator('#v2-gl-dots .v2-gl-dot');
    await row.scrollIntoViewIfNeeded();
    const cards = await row.locator('.tp-gl-card').count();
    expect(cards).toBeGreaterThan(1);
    expect(await row.evaluate((e) => [['auto', 'scroll'].includes(getComputedStyle(e).overflowX), e.scrollWidth > e.clientWidth + 1])).toEqual([true, true]);
    await expect(dots).toHaveCount(cards);
    await expect(page.locator('#v2-gl-dots [aria-current="true"]')).toHaveCount(1);
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    // a dot takes the row to its card, and the current dot follows (two cards in Phase 1 while the fan zones card is hidden,
    // 3 Dec 2026)
    await dots.last().click();
    await expect(dots.last()).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('#v2-gl-dots [aria-current="true"]')).toHaveCount(1);
    expect(await row.evaluate((e) => e.scrollLeft)).toBeGreaterThan(0);
    await dots.first().click();
    await expect(dots.first()).toHaveAttribute('aria-current', 'true');
    await expect(row).not.toContainText(/fan zone|village/i);
  });

  for (const [name, size] of [['a phone', PHONE], ['desktop', WIDE]]) {
    test(`The bar on ${name} (15 Dec 2026, as Phase 2): logo, Home, Your plan, Play in one row; Home is marked; Your plan opens the sheet`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(v2url('hifi'));
      await settled(page);
      const tabs = page.locator('#tp-cap .tp-cap-i');
      await expect(tabs).toHaveText([/home/i, /your plan/i, /play/i]);
      await expect(tabs.first()).toHaveAttribute('aria-current', 'page');
      const logo = await page.locator('#v2-bar .tp-logo').boundingBox(), last = await tabs.last().boundingBox();
      expect(logo.y + logo.height).toBeLessThanOrEqual((await page.locator("#v2-bar").boundingBox()).height);   // the logo sits in the bar
      expect(Math.abs((last.y + last.height) - (await page.locator('#v2-bar').boundingBox()).height)).toBeLessThanOrEqual(1);   // one row
      await expect(page.locator('.tp-lockup, #v2-sl, #v2-menu-btn')).toHaveCount(0);   // the header's lockup and the section links went
      await tabs.nth(1).click();
      await expect(page.locator('.v2-sv-empty')).toBeVisible();   // the Your plan sheet, empty
    });
  }

  test('The Play section has no Play now or Or see all the places: the picture is the way in, and focus goes back to it', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    const sec = page.locator('#tp-home-kick');
    await expect(sec.locator('.tp-home-cta')).toHaveCount(0);
    await expect(sec.getByText('Or see all the places')).toHaveCount(0);
    const hit = page.locator('#v2-demo-hit');
    await expect(hit).toHaveAttribute('aria-label', 'Play Drop goal');
    await hit.click();
    await expect(page.locator('#v2-ob .v2-ob-h')).toHaveText('Who are you kicking for?');
    await page.keyboard.press('Escape');
    await expect(page.locator('#v2-play')).toBeHidden();
    await expect(hit).toBeFocused();
  });

  test('A link that opens the game opens it once: refreshing shows Home', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    await page.evaluate(() => { localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: ['Wales'] })); localStorage.setItem('v2ob-seen', '1'); });
    await page.goto(v2url('hifi', 'view=kick'));
    await expect(page.locator('#v2-play')).toBeVisible();
    expect(page.url()).not.toContain('view=kick');
    expect(new URL(page.url()).search).toBe('?phone&theme=hifi');
    await page.reload();
    await expect(page.locator('#tp-home')).toBeVisible();
    await expect(page.locator('#v2-play')).toBeHidden();
  });

  test('Pick a team reads Tap your team before anyone has picked, with the quiet line, and nothing to clear', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    await expect(page.locator('#v2-p1-team-intro')).toContainText('Tap your team');
    await expect(page.locator('#v2-p1-quiet')).toHaveText('No team? Everything below works without one.');
    await expect(page.locator('[data-v2-clear]')).toHaveCount(0);   // nothing to clear yet
  });

  // A pick puts the team's matches in Your plan (2 Dec 2026): the button comes in, counting them, and screen readers hear it
  test('Pick a team says who is followed, and its matches come into Your plan', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    await expect(planBtn(page)).toBeHidden();
    await page.locator('#v2-p1-pick [data-v2-team="England"]').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You\u2019re following England');
    await expect(page.locator('#v2-p1-pick')).not.toContainText('added');
    await expect(page.locator('#tp-live')).toContainText('Their matches are in your plan.');
    await expect(planBtn(page)).toBeVisible();
    await expect(planBtn(page).locator('.v2-pb-n')).toHaveText('3');
    await expect(planBtn(page)).toHaveAccessibleName('Your plan, 3 matches');
  });
});
