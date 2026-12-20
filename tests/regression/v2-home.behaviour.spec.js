// Version 2 (Phase 1), Home: its sections, the header, the Play section's picture (the way into the game), How to play and Pick a team.
// Split from v2.behaviour.spec.js on 2 Dec 2026; every test keeps its name. Every test also fails on a console error (helpers.js).
import { test, expect, SIZES, settled } from './helpers.js';
import { V2, v2url, frameOf, openGame, kickAt, inGame, seePlaces, score, playNow, game, state, pitchClick, WIDE, PHONE, openGameAt, showCard, planBtn, sheet, homeWithPlan } from './v2-helpers.js';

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
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You\u2019re following Wales');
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

  for (const [phase, route] of [[1, 'prototype-pick-your-team-v2-frame.html'], [2, 'experimental/frame.html']]) {
    for (const width of [390, 1440]) {
      test(`Drop Goal teaser in Phase ${phase} at ${width}px shows the sample standings and opens the game`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.goto(`/wireframes/${route}?${width < 1024 ? 'phone' : 'desktop'}&theme=hifi`);
        const section = page.locator('#tp-home-kick');
        const pitch = section.getByRole('button', { name: /Tap to kick/i });
        const board = section.getByRole('table', { name: /sample/i });
        await expect(board.locator('tbody tr')).toHaveCount(5);
        await expect(board.locator('tbody tr').first().locator('td,th')).toHaveText(['1', 'Ireland', '63']);
        await pitch.scrollIntoViewIfNeeded();
        await expect(pitch.locator('.kick-meter img')).toHaveCSS('animation-name', 'none');
        const field = await pitch.boundingBox(), table = await board.boundingBox();
        if (width < 1024) expect(table.y).toBeGreaterThan(field.y + field.height);
        else expect(table.x).toBeGreaterThan(field.x + field.width);
        await pitch.press('Enter');
        const gameLayer = page.locator(phase === 1 ? '#v2-play' : '#sb-play');
        await expect(gameLayer).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(gameLayer).toBeHidden();
        await expect(pitch).toBeFocused();
      });
    }
  }

  test('Home runs hero, welcome, Pick a team, map, reads, Go beyond, social, Play, At a glance, questions, then share and updates above the footer (19 Dec 2026); At a glance is rows on Purple, each with a Ticker, and no fan zones row while Phase 1 has no fan zone data', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    const tops = await page.evaluate(() => ['.tp-home-hero', '#tp-home-welcome', '#v2-p1-team', '#v2-wm', '#tp-home-reads', '#v2-p1-beyond', '#v2-soc', '#tp-home-kick', '#tp-home-glance', '#tp-home-faq', '#tp-home-share', '#tp-home-news', '.tp-home-foot']
      .map((s) => Math.round(document.querySelector('#tp-home ' + s).getBoundingClientRect().top)));
    expect(tops).toEqual([...tops].sort((a, b) => a - b));
    expect(new Set(tops).size).toBe(tops.length);
    const sec = page.locator('#tp-home-glance');
    await expect(sec.locator('.tp-fr-h')).toHaveText(['Events', 'Accommodation']);
    await expect(sec.locator('[data-tk="Adventure|starts here"]')).toHaveCount(0);
    await expect(sec.locator('.tp-tk')).toHaveCount(2);
    await expect(sec).not.toContainText(/fan zone|village/i);
    await expect(page.getByRole('heading', { name: 'Rugby World Cup 2027 at a glance' })).toHaveCount(1);
    // nothing scrolls sideways, though the bands run past the screen
    expect(await page.evaluate(() => { const b = document.querySelector('#tp-phone .cn-body'); return b.scrollWidth - b.clientWidth; })).toBeLessThanOrEqual(0);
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
    await expect(hit).toHaveAttribute('aria-label', 'Tap to kick – play Drop Goal');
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

  test('Pick a team reads Pick your team before anyone has picked, with the quiet line, and nothing to clear', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    await expect(page.locator('#v2-p1-team-intro')).toContainText('Pick your team');
    await expect(page.locator('#v2-p1-quiet')).toHaveText('No team? Everything below works without one.');
    await expect(page.locator('[data-v2-clear]')).toHaveCount(0);   // nothing to clear yet
  });

  // A pick puts the team's matches in Your plan (2 Dec 2026): the button comes in, counting them, and screen readers hear it
  test('Pick a team says who is followed, and its matches come into Your plan', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto(v2url('hifi'));
    await expect(planBtn(page)).toBeHidden();
    await page.locator('#v2-p1-pick [data-v2-team="England"]').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You\u2019re following England');
    await expect(page.locator('#v2-p1-pick')).not.toContainText('added');
    await expect(page.locator('#tp-live')).toContainText('Their matches are in your plan.');
    await expect(planBtn(page)).toBeVisible();
    await expect(planBtn(page).locator('.v2-pb-n')).toHaveText('3');
    await expect(planBtn(page)).toHaveAccessibleName('Your plan, 3 matches');
  });
});
