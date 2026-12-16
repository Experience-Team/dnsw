// Experimental (public/wireframes/experimental/frame.html), Home: the agreed sections in order, and finding a place in a sheet. Split from experimental.behaviour.spec.js on 2 Dec 2026;
// every test keeps its name. Self-contained: it does not use helpers.js's page set-up, which targets Version 1.
import { test, expect } from '@playwright/test';
import { settled, fanClick } from './helpers.js';
import { URL, PHONE, toPlan, toPlanWith } from './experimental-helpers.js';

// 1 Dec 2026: the sections that render on Home, in order, on a phone and on desktop. The retired sections (the first planner
// sections, All matches and the old Play section) are removed; on desktop two of them had shown while they were only hidden
test.describe('Phase 2: Home shows the agreed sections, in order', () => {
  const SHOWN = () => [...document.querySelectorAll('#tp-home > *')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 0)
    .map((el) => el.id || (el.matches('.tp-home-hero') ? 'hero' : el.tagName === 'FOOTER' ? 'footer' : el.className));
  const ORDER = ['hero', 'tp-home-welcome', 'tp-home-reads', 'v1-p-team', 'ex-wm', 'tp-home-kick', 'v1-p-venues', 'v1-p-beyond', 'tp-home-glance',
    'tp-home-faq', 'tp-soc', 'tp-home-share', 'tp-home-news', 'footer'];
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
test.describe('Phase 2: find a place in a sheet on a phone', () => {
  test.use({ viewport: PHONE, hasTouch: true });
  async function toStay(page) {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-card2:visible', { hasText: /France/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.getByRole('button', { name: /^Next/ }).last().click();
    await page.getByRole('button', { name: /Next: your stay/ }).click();   // Your matches (9 Dec 2026), as they start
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
    await expect(page.locator('.tp-quick .tp-chip[data-base="Parramatta"]')).toBeFocused();   // the place joins the pills, picked (9 Dec 2026)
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

  // 9 Dec 2026: the places are pills picked together; the search adds a picked pill; Staying outside NSW (a checkbox in the bar since 12 Dec 2026) replaces them
  test('the stay pills: several can be picked, a searched place joins them picked, and Staying outside NSW replaces them and is replaced', async ({ page }) => {
    await toStay(page);
    const pill = (t) => page.locator('.tp-quick .tp-chip:visible', { hasText: t });
    const stays = () => page.evaluate(() => { const t = window.tpPicker.state.trip || {}; return t.base === 'outside' ? ['outside'] : window.tpPicker.staysOf(t); });
    const next = page.getByRole('button', { name: /See your plan/ });
    await expect(next).toBeDisabled();
    const quick = page.locator('.tp-quick .tp-chip:not(.tp-chip--out):visible');
    const B = await quick.nth(1).getAttribute('data-base');   // the second quick answer follows France's matches
    await pill('Sydney CBD').click();
    await quick.nth(1).click();
    expect(await stays()).toEqual(['Sydney CBD', B]);
    await expect(pill('Sydney CBD')).toHaveAttribute('aria-pressed', 'true');
    await expect(quick.nth(1)).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#tp-place-btn').click();
    await page.keyboard.type('parr');
    await page.locator('#tp-ps-list .tp-place-opt').first().click();
    expect(await stays()).toEqual(['Sydney CBD', B, 'Parramatta']);
    await expect(pill('Parramatta')).toHaveAttribute('aria-pressed', 'true');
    await expect(pill('Parramatta')).toBeFocused();
    // The search no longer offers a place already picked
    await page.locator('#tp-place-btn').click();
    await page.keyboard.type('parr');
    await expect(page.locator('#tp-ps-list .tp-place-opt')).toHaveCount(0);
    await page.keyboard.press('Escape');
    // A pill is a switch
    await quick.nth(1).click();
    expect(await stays()).toEqual(['Sydney CBD', 'Parramatta']);
    // Since 12 Dec 2026 Outside NSW is not a pill: it is a centred checkbox in the bar above See your plan; ticked, it
    // replaces the places, and a place unticks it
    await expect(pill('Or staying outside of NSW?')).toHaveCount(0);
    const out = page.getByRole('checkbox', { name: 'Staying outside of NSW' });
    await expect(out).toHaveAttribute('aria-checked', 'false');
    await out.click();
    expect(await stays()).toEqual(['outside']);
    await expect(out).toHaveAttribute('aria-checked', 'true');
    await expect(out).toBeFocused();
    await expect(page.locator('.tp-quick .tp-chip[aria-pressed="true"]:visible')).toHaveCount(0);
    await expect(next).toBeEnabled();
    await pill('Sydney CBD').click();
    expect(await stays()).toEqual(['Sydney CBD']);
    await expect(out).toHaveAttribute('aria-checked', 'false');
    await out.click(); await out.click();   // ticked then unticked: nothing picked
    expect(await stays()).toEqual([]);
    await expect(next).toBeDisabled();
    await pill('Sydney CBD').click();
    await pill('Sydney CBD').click();   // none picked is not an answer
    await expect(next).toBeDisabled();
  });
});

// 3 Dec 2026, after testing. Tapping the team picked unselects it; Make more of match day leads with the team's precinct, tagged
// "[Team] play here" (not a border that reads as a choice); since 9 Dec 2026 the others follow it in one sideways row
test.describe('Phase 2: the team picked, and the precincts for it', () => {
  const tile = (page, n) => page.locator(`#v1-p-pick [data-v1-team="${n}"]`);
  const home = async (page) => { await page.setViewportSize(PHONE); await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset'); await expect(page.locator('#ex-wm-list > li').first()).toBeAttached(); };
  const top = (page) => page.locator('#v1-p-venues-list > li');

  test('a tap on the team picked unselects it, and Clear teams shows only while two or more teams are picked', async ({ page }) => {
    await home(page);
    await tile(page, 'Scotland').click();
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following Scotland');
    // The grid stays, Scotland marked; with one team there is no Clear teams, as a tap on it takes it off (3 Dec 2026)
    await expect(tile(page, 'Scotland')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-v1-clear]')).toHaveCount(0);
    // A second team brings Clear teams under the grid, and taking one off hides it again
    await tile(page, 'Wales').click();
    await expect(page.locator('[data-v1-clear]')).toHaveText('Clear teams');
    await tile(page, 'Wales').click();
    await expect(page.locator('[data-v1-clear]')).toHaveCount(0);
    await tile(page, 'Scotland').click();
    await expect(page.locator('#v1-p-team-title')).toHaveText('Plan your third half');
    await expect(tile(page, 'Scotland')).toHaveAttribute('aria-pressed', 'false');
    await expect(tile(page, 'Scotland')).toBeFocused();
    await expect(page.locator('[data-v1-clear]')).toHaveCount(0);
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual([]);
  });

  // 9 Dec 2026: the precincts are a row of cards that scrolls sideways; the team's first, tagged, the others after it in the row
  test('the precincts: a row of cards, the team\'s first with a tag; with no team, all of them untagged', async ({ page }) => {
    await home(page);
    await expect(top(page)).toHaveCount(3);
    await expect(page.locator('#v1-p-venues .v1-p-venue-tag')).toHaveCount(0);
    // a row that scrolls sideways, not a stack; nothing on the page itself can be dragged sideways
    const row = page.locator('#v1-p-venues-list');
    expect(await row.evaluate((e) => e.scrollWidth > e.clientWidth + 10)).toBe(true);
    expect(await page.evaluate(() => { const b = document.querySelector('#tp-phone .tp-body'); return b.scrollWidth - b.clientWidth; })).toBeLessThanOrEqual(0);
    const tops = await top(page).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
    expect(new Set(tops).size).toBe(1);
    // each card: a picture of the stadium, a link to the stadium and a link to the place
    for (const li of await top(page).all()) {
      await expect(li.locator('img.v1-p-venue-img')).toHaveAttribute('src', /assets\/images\/home-stadium-/);
      await expect(li.locator('[data-v1-stadium]')).toHaveCount(1);
      await expect(li.locator('a.tp-out')).toHaveAttribute('href', /^https:\/\/www\.(sydney|visitnsw)\.com\//);
    }
    await tile(page, 'Uruguay').click();
    await expect(top(page)).toHaveCount(3);
    await expect(top(page).first().locator('.v1-p-venue-tag')).toHaveText('Uruguay play here');
    await expect(page.locator('#v1-p-venues .v1-p-venue-tag')).toHaveCount(1);
    // a team with no NSW match: all of them, none tagged (Uruguay taken off first, as teams now add up)
    await tile(page, 'Uruguay').click();
    await tile(page, 'Scotland').click();
    await expect(top(page)).toHaveCount(3);
    await expect(page.locator('#v1-p-venues .v1-p-venue-tag')).toHaveCount(0);
  });

  test('a precinct\'s stadium link opens the stadium\'s details, and closing it goes back to the link', async ({ page }) => {
    await home(page);
    const link = top(page).first().locator('[data-v1-stadium]');
    await link.scrollIntoViewIfNeeded();
    const y = await page.evaluate(() => document.querySelector('#tp-phone .tp-body').scrollTop);
    await link.click();
    await expect(page.locator('.ex-wm-sheet')).toBeVisible();
    await expect(page.locator('#ex-wm-sh-title')).toHaveText(await link.textContent());
    await page.keyboard.press('Escape');
    await expect(page.locator('.ex-wm-sheet')).toBeHidden();
    await expect(link).toBeFocused();
    expect(await page.evaluate(() => document.querySelector('#tp-phone .tp-body').scrollTop)).toBe(y);
  });
});

// 3 Dec 2026: with a team picked, Your plan's bar shows at the foot of Home, but it was inert until the planner's three
// questions were answered, so a tap went through to the page. On Home it now takes you to the planner, at the step reached
test.describe('Phase 2: Your plan\'s bar on Home opens the planner', () => {
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`with a team picked and the questions not yet answered (${size.width} wide)`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset');
      await fanClick(page, page.locator('#v1-p-pick [data-v1-team="Uruguay"]'));
      const bar = page.locator('#tp-tl-toggle');
      await expect(bar).toBeVisible();
      await bar.click();
      await expect(page.getByText('Step 1 of 4')).toBeVisible();
      expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['Uruguay']);   // the team carries over
    });
  }
});

// 3 Dec 2026 (asked for): on a phone, Pick another team sits above Plan around your matches and opens the team grid in a
// sheet where the person is; picks add or take off teams, with a Save bar, and the page holds still. Not on desktop
test.describe('Phase 2: Pick another team', () => {
  const tile = (page, n) => page.locator(`#v1-p-pick [data-v1-team="${n}"]`);
  // 14 Dec 2026 (round 2 testing): a tap picks and the page stays put; Done folds the grid into the hand and glides to the matches
  test('a tap on a team holds the page; Done folds the grid into the hand, the counts tick up and it glides to their matches; Change teams opens the grid again', async ({ page }) => {
    await page.setViewportSize(PHONE); await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset');
    await tile(page, 'France').scrollIntoViewIfNeeded();
    const y0 = await tile(page, 'France').evaluate((e) => e.parentElement.getBoundingClientRect().top);   // the card's place (a picked card lifts)
    await tile(page, 'France').click();
    await tile(page, 'Japan').click();
    await expect(tile(page, 'Japan')).toHaveAttribute('aria-pressed', 'true');
    await settled(page);
    expect(Math.abs((await tile(page, 'France').evaluate((e) => e.parentElement.getBoundingClientRect().top)) - y0)).toBeLessThanOrEqual(1);
    // the Done row sits pinned above the plan bar, in view, with Clear teams beside it
    const doneB = page.locator('[data-v1-done]');
    await expect(doneB).toHaveText('Done, see their matches');
    await expect(doneB).toBeInViewport();
    const [rowBottom, barTop] = await page.evaluate(() => [document.querySelector('.v1-p-done').getBoundingClientRect().bottom, document.getElementById('tp-tl-toggle').getBoundingClientRect().top]);
    expect(rowBottom).toBeLessThanOrEqual(barTop + 1);
    await expect(page.locator('.v1-p-done [data-v1-clear]')).toBeVisible();
    await doneB.click();
    await expect(page.locator('#v1-p-pick .v1-p-grps')).toHaveCount(0);
    await expect(page.locator('#v1-p-team-title')).toBeFocused();
    await expect(page.locator('.v1-p-count')).toHaveText('2 matches in NSW · 3 interstate');
    await settled(page);
    await expect(page.locator('#v1-p-team-title')).toBeInViewport();
    await expect(page.locator('#v1-p-follow .v1-p-pm').first()).toBeInViewport();
    await expect(page.locator('.v1-p-off a')).toHaveText(/Full draw on the official site/);
    await page.locator('[data-v1-change]').click();
    await expect(tile(page, 'France')).toBeFocused();
    await expect(page.locator('[data-v1-done]')).toBeVisible();
    await page.locator('[data-v1-done]').click();
    await page.locator('[data-v1-change]').click();
    await tile(page, 'Japan').click();   // back to France alone
    const another = page.locator('#v1-p-pick [data-open="team"]');
    // into the middle of the screen, clear of the plan bar: "if needed" can leave it under the bar, and the click then scrolls the page
    await another.evaluate((e) => e.scrollIntoView({ block: 'center' }));
    await settled(page);
    const at = await another.evaluate((e) => e.getBoundingClientRect().top);
    await another.click();
    await expect(page.locator('#tp-pm-title')).toHaveText('Pick another team');
    await page.locator('#tp-pm [data-v1-team="Wales"]').click();
    await expect(page.locator('#tp-pm')).toBeVisible();
    await expect(page.locator('#tp-pm')).toContainText('Wales added.');
    await page.locator('#tp-pm [data-pm-save]').click();
    await expect(page.locator('#tp-pm')).toBeHidden();
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following France and Wales');
    await expect(another).toBeFocused();
    await settled(page);   // the section redraws under the closing sheet; measure once the page has settled
    expect(Math.abs((await another.evaluate((e) => e.getBoundingClientRect().top)) - at)).toBeLessThanOrEqual(2);
    // the map and the precincts follow both teams; Clear teams clears them
    await expect(page.locator('#ex-wm-filters [aria-pressed="true"]')).toHaveText('Your teams’ matches');
    await page.locator('[data-v1-clear]').click();
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual([]);
    await expect(page.locator('#v1-p-quiet')).toBeVisible();
  });
  test('not on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 }); await page.goto('/wireframes/experimental/frame.html?phone&theme=hifi&reset');
    await fanClick(page, tile(page, 'France'));
    await expect(page.locator('#v1-p-pick [data-open="team"]')).toBeHidden();
  });
});

// 15 Dec 2026 (Figma Navigation 526:711): on Home the picture starts straight under the bar, on a phone and in the phone frame
// beside the viewer on a desktop (it replaced the tabs floating over the picture, 3 Dec 2026)
test.describe('Phase 2: the hero meets the header', () => {
  for (const [size, q] of [[{ width: 390, height: 844 }, '?phone&theme=hifi&reset'], [{ width: 1440, height: 900 }, '?theme=hifi&reset']]) {
    test(`the picture butts up against the bar (${size.width} wide)`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/wireframes/experimental/frame.html' + q);
      await expect(page.locator('#tp-phone .tp-home-hero')).toBeVisible();
      const g = await page.evaluate(() => { const ph = document.getElementById('tp-phone'), n = ph.querySelector('.tp-cap-wrap').getBoundingClientRect(), h = ph.querySelector('.tp-home-hero').getBoundingClientRect();
        return { butts: Math.abs(h.top - n.bottom) <= 1 }; });
      expect(g).toEqual({ butts: true });
    });
  }
});

// 15 Dec 2026 (Figma Home): the hero is a Yellow ticker that runs sideways, then the video edge to edge; the round button
// pauses and plays the motion
test.describe('Phase 2: the hero (Figma Home)', () => {
  for (const [size, q, band] of [[{ width: 390, height: 844 }, '?phone&reset', 52], [{ width: 1440, height: 900 }, '?desktop&reset', 141]]) {
    test(`the ticker runs and pauses, and the video is edge to edge (${size.width} wide)`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/wireframes/experimental/frame.html' + q);
      await settled(page);
      const x = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('#tp-phone .tp-ticker-run')).transform).m41);
      const g = await page.evaluate(() => { const t = document.querySelector('#tp-phone .tp-ticker').getBoundingClientRect(), v = document.querySelector('#tp-phone .tp-home-video').getBoundingClientRect();
        return { band: Math.round(t.height), left: Math.round(v.left), under: Math.abs(v.top - t.bottom) <= 1, wide: v.width >= document.documentElement.clientWidth - 20 }; });
      expect(g).toEqual({ band, left: 0, under: true, wide: true });
      await expect(page.locator('#tp-phone .tp-ticker .tp-count').first()).toContainText('to go');
      const a = await x(); await page.waitForTimeout(400); expect(await x()).toBeLessThan(a);   // time: it moves
      const btn = page.locator('#tp-phone .tp-hero-motion');
      await btn.click();
      await expect(btn).toHaveAttribute('aria-label', 'Play motion');
      await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector('#tp-phone .tp-ticker-run')).animationPlayState)).toBe('paused');
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      const p1 = await x(); await page.waitForTimeout(400); expect(Math.abs((await x()) - p1)).toBeLessThan(1);   // paused
      await btn.click();
      await expect(btn).toHaveAttribute('aria-label', 'Pause motion');
    });
  }
});

// 3 Dec 2026 (asked for): on Drop goal's team step the line under the heading sits as far from the heading as from the cards,
// on a phone (the grid) and on desktop (the fan), and the grid keeps a margin either side of the cards
test.describe('Phase 2: Drop goal\'s team step (3 Dec 2026)', () => {
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`the intro line sits evenly between the heading and the cards (${size.width} wide)`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/wireframes/experimental/frame.html?flow=c&phone&reset');
      const k = page.locator('#tp-home-kick [data-view="kick"]').first();
      await k.scrollIntoViewIfNeeded();
      await k.click();
      await expect(page.locator('#sb-ob')).toBeVisible();
      await settled(page);
      const g = await page.evaluate(() => { const pn = document.querySelector('.sb-ob-panel--team'), r = (e) => e.getBoundingClientRect(), h = r(pn.querySelector('.sb-ob-h')), p = r(pn.querySelector('.sb-ob-p')),
        w = pn.querySelector('.tp-fan2-wrap'), cards = [...w.querySelectorAll('[data-team], button')].map(r), top = Math.min(...cards.map((c) => c.top)), wr = r(w), ph = r(document.getElementById('sb-ob'));
        return { above: Math.round(p.top - h.bottom), below: Math.round(top - p.bottom), grid: w.classList.contains('is-grid'), sides: w.classList.contains('is-grid') ? [Math.round(Math.min(...cards.map((c) => c.left)) - ph.left), Math.round(ph.right - Math.max(...cards.map((c) => c.right)))] : null }; });
      expect(Math.abs(g.above - g.below)).toBeLessThanOrEqual(2);
      if (g.grid) for (const s of g.sides) expect(s).toBeGreaterThanOrEqual(8);
    });
  }
});

// 15 Dec 2026 (Figma Navigation 526:711): the bar. The section showing is marked; the bar goes up with the page on a scroll
// down, comes back on a scroll up, and settles fully shown or fully hidden
test.describe('Phase 2: the bar', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test('marks the section showing, and moves with the scroll', async ({ page }) => {
    await page.goto('/wireframes/experimental/frame.html?phone&reset');
    const bar = page.locator('#tp-phone .tp-cap-wrap'), top = () => bar.evaluate((e) => Math.round(e.getBoundingClientRect().bottom));
    await expect(page.locator('#tp-cap [aria-current="page"]')).toHaveText('Home');
    await expect(page.locator('#tp-cap .tp-cap-i[data-view="plan"]')).toHaveAccessibleName('3rd half');
    expect(await top()).toBe(56);
    await page.mouse.move(195, 400);
    await page.mouse.wheel(0, 20); await settled(page);
    expect(await top()).toBe(56);                          // a short scroll down from the top settles it back
    await page.mouse.wheel(0, 600); await settled(page);
    expect(await top()).toBe(0);                           // scrolled down: gone
    await page.mouse.wheel(0, -20); await settled(page);
    expect(await top()).toBe(56);                          // a little way up: back
    await page.locator('#tp-cap .tp-cap-i[data-view="plan"]').click();
    await expect(page.locator('#tp-cap [aria-current="page"]')).toHaveAttribute('data-view', 'plan');
    await expect(page).toHaveTitle(/^Plan your 3rd half/);
  });
  test('the logo goes to Home (15 Dec 2026)', async ({ page }) => {
    await toPlan(page);
    await page.getByRole('button', { name: 'The Third Half, Home' }).click();
    await expect(page.locator('#tp-cap [aria-current="page"]')).toHaveText('Home');
    await expect(page.locator('#tp-home')).toBeVisible();
  });
});
