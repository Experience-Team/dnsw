// Version 2, Phase 1 (29 Nov 2026): one scrolling page that rewrites itself around the team picked. Order, personalising in place,
// Pick a team, a team with no NSW match, the map and match list, Drop goal's result link, and Share (v2/v2-phase1.js).
import { test, expect } from './helpers.js';

const V2 = '/wireframes/prototype-pick-your-team-v2-frame.html';
const url = (extra = '') => `${V2}?${['phone', 'theme=hifi', extra].filter(Boolean).join('&')}`;
const PHONE = { width: 390, height: 844 };

async function home(page, extra = 'reset', size = PHONE) {
  await page.setViewportSize(size);
  await page.goto(url(extra));
  await expect(page.locator('#v2-p1-team')).toBeAttached();
  await expect(page.locator('#v2-p1-list > li').first()).toBeAttached();
}
const pick = (page, team) => page.locator(`#v2-p1-pick [data-v2-team="${team}"]`);
const rows = (page) => page.locator('#v2-p1-list > li.v2-m');
const bodyTop = (page) => page.evaluate(() => document.querySelector('.tp-body').scrollTop);
// The sections that actually render on Home, in order, and the order agreed for Phase 1 (1 Dec 2026)
const SHOWN = () => [...document.querySelectorAll('#tp-home > *')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 0).map((el) => el.id || (el.matches('.tp-home-hero') ? 'hero' : el.tagName === 'FOOTER' ? 'footer' : el.className));
const ORDER = ['hero', 'tp-home-welcome', 'tp-home-reads', 'v2-p1-team', 'v2-p1-matches', 'tp-home-kick', 'v2-p1-beyond', 'tp-home-faq', 'tp-home-share', 'tp-home-news', 'tp-home-glance', 'v2-soc', 'footer'];

test.describe('Version 2, Phase 1: one page that rewrites itself around the team', () => {
  test('the sections run in order, and the retired ones are gone from the page', async ({ page }) => {
    await home(page);
    // What renders, not what lacks the hidden attribute: a layout rule can show a hidden section (1 Dec 2026)
    expect(await page.evaluate(SHOWN)).toEqual(ORDER);
    // Removed on 1 Dec 2026, not hidden: the first planner sections and Make more of match day
    await expect(page.locator('#tp-home-plan, #tp-home-where, #v2-p1-venues')).toHaveCount(0);
    // The hero carries the slogan, the dates and the number of matches in NSW
    await expect(page.locator('#tp-home-h1')).toHaveText('Welcome to The Third Half');   // the one visible h1 is the welcome block's (30 Nov 2026)
    await expect(page.locator('.tp-home-hero .tp-event')).toContainText('1 Oct');
    await expect(page.locator('#v2-p1-nsw')).toHaveText('17 matches in NSW, in Sydney and Newcastle');
  });

  test('with no team every section still works and shows everything', async ({ page }) => {
    await home(page);
    await expect(page.locator('#v2-p1-pick [data-v2-team]')).toHaveCount(24);
    await expect(page.locator('#v2-p1-pick .v2-p1-t-nsw')).toHaveCount(15);   // the teams that play in NSW are marked
    await expect(page.locator('#v2-p1-quiet')).toHaveText('No team? Everything below works without one.');
    await expect(rows(page)).toHaveCount(17);
    await expect(page.locator('#v2-p1-regions > li')).toHaveCount(7);
    await expect(page.locator('#v2-p1-map .v2-p1-pin:not(.is-off)')).toHaveCount(3);
    await expect(page.locator('#v2-p1-filters [data-v2-filter]')).toHaveText(['All (17)', 'Sydney', 'Newcastle', 'Later rounds']);
    // Each row: date, teams, venue and city, kick-off in Sydney time; the later rounds read teams to be decided
    await expect(rows(page).first()).toContainText('Sun 3 Oct');
    await expect(rows(page).first()).toContainText('Japan v Samoa');
    await expect(rows(page).first()).toContainText('Newcastle Stadium, Newcastle');
    await expect(rows(page).first()).toContainText('12:15pm Sydney time');
    await expect(rows(page).nth(9)).toContainText('Teams to be decided');
    // A quiet link to the official site per match, in a new tab
    const tix = rows(page).first().locator('a.v2-m-tix');
    await expect(tix).toHaveText(/Tickets on the official site/);
    await expect(tix).toHaveAttribute('target', '_blank');
    expect(await tix.getAttribute('rel')).toContain('noopener');
  });

  // 1 Dec 2026: the grid stays once a team is picked (their card under it), and the page glides to the map, which takes focus
  test('one tap picks a team: the grid stays with the team marked, their card follows, and the page goes to the map', async ({ page }) => {
    await home(page);
    await pick(page, 'France').scrollIntoViewIfNeeded();
    await pick(page, 'France').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You’re following France');
    await expect(page.locator('#v2-p1-pick [data-v2-team]')).toHaveCount(24);
    await expect(pick(page, 'France')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#v2-p1-change')).toHaveCount(0);                    // no Change: a tap on another team switches
    expect(await page.evaluate(() => document.getElementById('v2-p1-card').getBoundingClientRect().top > document.querySelector('#v2-p1-pick .v2-p1-grid').getBoundingClientRect().bottom)).toBe(true);
    await expect(page.locator('#v2-p1-matches-title')).toBeFocused();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('v2-p1-matches-title').getBoundingClientRect().top - document.querySelector('.tp-body').getBoundingClientRect().top))).toBeLessThan(140);
    await expect(page.locator('#v2-p1-pick .v2-p1-pms').first()).toContainText('France v Samoa');
    await expect(page.locator('#v2-p1-quiet')).toBeHidden();                       // "No team?" goes once a team is picked
    // Their card counts down to their next NSW match; the change is in view at the map, so there is no toast (check 11)
    await expect(page.locator('#v2-p1-card')).toContainText(/Next in NSW\s*\d+ days to France v Samoa/);
    await expect(page.locator('.tp-toast')).toBeHidden();
    // The sections that change say so in their heading; Go beyond the match does not change
    for (const id of ['v2-p1-matches-title', 'tp-home-kick-title']) await expect(page.locator(`#${id} .v2-p1-for`)).toHaveText(', For France');   // the comma is for screen readers only
    await expect(page.locator('#v2-p1-beyond-title .v2-p1-for')).toHaveCount(0);
    // The map and list follow: their match, their chip, and the picker's own state
    await expect(page.locator('#v2-p1-filters [aria-pressed="true"]')).toHaveText('France (1)');
    await expect(rows(page)).toHaveCount(1);
    await expect(page.locator('#v2-p1-map .v2-p1-pin:not(.is-off)')).toHaveCount(1);
    expect(await page.evaluate(() => window.v2Picker.state.picked)).toEqual(['France']);
    // Their matches in one list by date, each tagged In NSW or Interstate (30 Nov 2026)
    expect(await page.locator('#v2-p1-pick .v2-p1-h3').allInnerTexts()).toEqual(['France’s matches']);
    expect(await page.locator('#v2-p1-pick .v2-p1-pm-d').allInnerTexts()).toEqual(['Sat 2 Oct', 'Sat 9 Oct', 'Sun 17 Oct']);
    expect(await page.locator('#v2-p1-pick .v2-p1-tag').allInnerTexts()).toEqual(['INTERSTATE', 'INTERSTATE', 'IN NSW']);
  });

  test('one tap on another team switches, and Follow no team drops it without moving the page', async ({ page }) => {
    await home(page);
    await pick(page, 'France').click();
    await pick(page, 'Japan').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You’re following Japan');
    expect(await page.evaluate(() => window.v2Picker.state.picked)).toEqual(['Japan']);   // one team, the old pick replaced
    await expect(rows(page)).toHaveCount(await page.evaluate(() => window.v2Picker.teams['Japan'].nsw));
    await page.locator('[data-v2-clear]').scrollIntoViewIfNeeded();
    const before = await bodyTop(page);
    await page.locator('[data-v2-clear]').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Pick a team');
    expect(Math.abs((await bodyTop(page)) - before)).toBeLessThanOrEqual(2);
    await expect(rows(page)).toHaveCount(17);
    expect(await page.evaluate(() => window.v2Picker.state.picked)).toEqual([]);
  });

  test('a team with no NSW match says so, lists its matches with their cities, and points to the fan festivals FAQ', async ({ page }) => {
    await home(page);
    await pick(page, 'Argentina').click();
    await expect(page.locator('#v2-p1-pick .v2-p1-inter')).toHaveText('Argentina play interstate. Watch with other fans in NSW.');
    const list = page.locator('#v2-p1-pick .v2-p1-pms li');
    await expect(list).toHaveCount(3);
    await expect(list.first()).toContainText('Brisbane');
    await expect(page.locator('#v2-p1-pick [data-v2-p1-faq]')).toHaveText('See the fan festivals FAQ');
    // Nothing is blocked: the map and list show every NSW match, and say why
    await expect(rows(page)).toHaveCount(17);
    await expect(page.locator('#v2-p1-count')).toContainText('Argentina have no matches in NSW');
    await expect(page.locator('#v2-p1-map .v2-p1-pin:not(.is-off)')).toHaveCount(3);
    // No invented fan zone venues: the page names none
    await expect(page.locator('#v2-p1-pick')).not.toContainText(/fan zone at|fan zone,/i);
  });

  test('a shared link with a team in it, and a returning visitor, land already personalised', async ({ page }) => {
    await home(page);                          // a first visit, then the link as it arrives (a link carries no reset)
    await page.goto(url('team=France'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You’re following France');
    await expect(page.locator('#v2-p1-pick [data-v2-team]')).toHaveCount(24);   // the grid stays, the team marked (1 Dec 2026)
    await expect(pick(page, 'France')).toHaveAttribute('aria-pressed', 'true');
    expect(await bodyTop(page)).toBeLessThan(5);                                  // a link lands at the top: only a tap here goes to the map
    await expect(rows(page)).toHaveCount(1);
    // The pick is kept: a reload without the link is still France
    await page.goto(url());
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You’re following France');
    // Names are matched without regard to case, and a name that is not a team is ignored
    await home(page);
    await page.goto(url('team=japan'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You’re following Japan');
    await home(page);
    await page.goto(url('team=Atlantis'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Pick a team');
  });

  test('the filters: all, their team, Sydney, Newcastle and later rounds, and a stadium pin narrows the list', async ({ page }) => {
    await home(page);
    const f = (name) => page.locator('#v2-p1-filters').getByRole('button', { name });
    await f('Sydney').click(); await expect(rows(page)).toHaveCount(13);
    await f('Newcastle').click(); await expect(rows(page)).toHaveCount(4);
    await f('Later rounds').click(); await expect(rows(page)).toHaveCount(8);
    await expect(rows(page).first()).toContainText('Teams to be decided');
    await expect(rows(page).first()).toContainText('Round of 16');
    await f(/^All/).click(); await expect(rows(page)).toHaveCount(17);
    await page.locator('#v2-p1-map [data-v2-venue="Newcastle Stadium"]').click();
    await expect(rows(page)).toHaveCount(4);
    await expect(page.locator('#v2-p1-map [data-v2-venue="Newcastle Stadium"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#v2-p1-filters .is-venue').click();
    await expect(rows(page)).toHaveCount(17);
  });

  test('the map fits its pins, and its labels stay inside it and clear of each other', async ({ page }) => {
    const check = async (label) => {
      const r = await page.evaluate(() => {
        const box = document.getElementById('v2-p1-map').getBoundingClientRect();
        const ls = [...document.querySelectorAll('#v2-p1-map .v2-p1-pin:not(.is-off)')].map((p) => ({ l: p.querySelector('.v2-p1-pin-l').getBoundingClientRect(), d: p.querySelector('.v2-p1-pin-i').getBoundingClientRect() }));
        const inside = ls.every(({ l, d }) => l.left >= box.left - 1 && l.right <= box.right + 1 && l.top >= box.top - 1 && l.bottom <= box.bottom + 1 && d.left >= box.left && d.right <= box.right && d.top >= box.top && d.bottom <= box.bottom);
        let overlap = false;
        for (let i = 0; i < ls.length; i++) for (let j = i + 1; j < ls.length; j++) {
          const a = ls[i].l, b = ls[j].l;
          if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) overlap = true;
        }
        return { n: ls.length, inside, overlap };
      });
      expect(r.inside, label + ': labels and pins inside the map').toBe(true);
      expect(r.overlap, label + ': no two labels overlap').toBe(false);
      return r.n;
    };
    for (const size of [PHONE, { width: 1280, height: 800 }]) {
      await home(page, 'reset', size);
      await page.locator('#v2-p1-map').scrollIntoViewIfNeeded();
      await page.waitForTimeout(900);
      expect(await check('no team')).toBe(3);
      await page.locator('#v2-p1-filters').getByRole('button', { name: 'Sydney' }).click(); await page.waitForTimeout(900);
      expect(await check('Sydney')).toBe(2);
      await page.locator('#v2-p1-filters').getByRole('button', { name: 'Newcastle' }).click(); await page.waitForTimeout(900);
      expect(await check('Newcastle')).toBe(1);
      for (const team of ['France', 'Italy', 'Ireland']) {
        await page.evaluate((t) => { window.v2P1.setTeam(t); }, team); await page.waitForTimeout(900);
        await check(team);
      }
    }
  });

  test('picking animates the change, and with reduced motion it switches without animation', async ({ page }) => {
    await home(page);
    await pick(page, 'Italy').scrollIntoViewIfNeeded();
    await pick(page, 'Italy').click();
    expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You’re following Italy');
    await expect.poll(() => page.evaluate(() => document.getAnimations().length), { timeout: 5000 }).toBe(0);   // the first change has settled
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => window.v2P1.setTeam('Japan'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('You’re following Japan');
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.target && /v2-p1|v2-m/.test(a.effect.target.className + a.effect.target.id)).length)).toBe(0);
  });

  test('Drop goal keeps needing a team, and everything else on the page does not', async ({ page }) => {
    await home(page);
    // No team: every part of the page is present and working; only the game asks for one
    await expect(page.locator('#v2-p1-matches')).toBeVisible();
    await expect(page.locator('#tp-home-faq')).toBeAttached();
    // Picking a team dresses Drop goal's how-to-play picture in their kit, and dropping the team goes back to the host's
    await expect(page.locator('#v2-demo-frame')).toHaveAttribute('src', /team=Australia/);
    await pick(page, 'France').click();
    await expect(page.locator('#v2-demo-frame')).toHaveAttribute('src', /team=France/);
    await page.locator('[data-v2-clear]').click();
    await expect(page.locator('#v2-demo-frame')).toHaveAttribute('src', /team=Australia/);
    await page.locator('#tp-home-kick [data-view="kick"]').first().scrollIntoViewIfNeeded();
    await page.locator('#tp-home-kick [data-view="kick"]').first().click();
    await expect(page.locator('#v2-ob')).toBeVisible();   // the team screen, the agreed exception
  });

  // Take your plan with you (30 Nov 2026, from the wireframe): the card says what the plan holds, and Share and export options opens
  // Your plan at its share step, or on Your plan while nothing is saved
  test('Take your plan with you: the card says what the plan holds, and Share and export options opens the share step', async ({ page }) => {
    await home(page);
    const card = page.locator('#v2-p1-sharecard'), btn = page.locator('#v2-p1-share-btn'), sv = page.locator('#v2-sv');
    await expect(page.locator('#tp-home-share-title')).toHaveText('Take your plan with you');
    await expect(card).toContainText('Your 3rd half');
    await expect(card).toContainText('Nothing in it yet.');
    await expect(page.locator('#tp-home-share .v2-p1-device')).toHaveText('Your plan is saved on this device only.');
    // nothing saved: nothing to share, so it opens on Your plan, whose empty state says how to add
    await btn.scrollIntoViewIfNeeded(); await btn.click();
    await expect(page.locator('#v2-sv-title')).toHaveText('Your plan');
    await page.keyboard.press('Escape');
    await expect(btn).toBeFocused();
    // a team and a save: the counts and the next match, and the button opens the share step with a way back
    await pick(page, 'Australia').click();
    await page.locator('#tp-reads button:has-text("Add")').first().click();
    await expect(card).toContainText(/\d+ matches, 1 thing saved/);
    await expect(card).toContainText('Next: New Zealand v Australia, Sat 9 Oct, 5:10pm, Stadium Australia');
    await expect(page.locator('#tp-home-share-title .v2-p1-for')).toHaveCount(0);   // no For Australia here
    await btn.scrollIntoViewIfNeeded(); await btn.click();
    await expect(page.locator('#v2-sv-title')).toHaveText('Share and export options');
    await expect(sv).toContainText('Copy plan');
    await page.locator('#v2-sv-back').click();
    await expect(page.locator('#v2-sv-title')).toHaveText('Your plan');
    await page.locator('#v2-sv-x').click();
    await expect(btn).toBeFocused();
    // the link a shared page carries still names the team
    const link = await page.evaluate(() => window.v2P1.shareUrl());
    expect(new URL(link).searchParams.get('team')).toBe('Australia');
  });

  // Copy link (30 Nov 2026): the link carries the plan to another browser; and Your plan opens tall, so Share and export options fits
  test('Copy link opens the same plan in another browser, and Your plan opens at its full height', async ({ page, browser, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await home(page);
    await pick(page, 'France').click();
    await page.locator('#tp-reads button:has-text("Add")').first().click();
    const btn = page.locator('#v2-p1-share-btn');
    await btn.scrollIntoViewIfNeeded(); await btn.click();
    const sv = page.locator('#v2-sv');
    await expect(page.locator('#v2-sv-title')).toHaveText('Share and export options');
    const fit = await sv.evaluate((s) => { const b = document.getElementById('v2-sv-body'), ph = document.getElementById('tp-phone').getBoundingClientRect(); return { share: s.getBoundingClientRect().height / ph.height, over: b.scrollHeight - b.clientHeight }; });
    expect(fit.share).toBeGreaterThan(0.85);
    expect(fit.over).toBeLessThanOrEqual(0);           // every option shows without scrolling at 390 x 844
    await page.locator('[data-ss="link"]').click();
    await expect(page.locator('[data-ss-state="link"]')).toHaveText('Link copied');
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toMatch(/[?&]plan=/);
    const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const q = await other.newPage();
    await q.goto(link);
    await expect(q.locator('#v2-p1-team-title')).toHaveText('You’re following France');
    await expect(q.locator('#v2-p1-sharecard')).toContainText('1 thing saved');
    expect(await q.evaluate(() => location.search)).not.toContain('plan=');   // the code comes off the address
    await other.close();
  });

  // 1 Dec 2026: on desktop the Share row (the phone's own share options) is left out; Copy link leads the Share group. Phones keep it
  test('Share and export options has no Share row on desktop, and keeps it on a phone', async ({ page }) => {
    for (const [size, want] of [[{ width: 1440, height: 900 }, ['link', 'mail', 'copy']], [{ width: 390, height: 844 }, ['share', 'link', 'mail', 'copy']]]) {
      await home(page, 'reset');
      await page.setViewportSize(size);
      await page.locator('#tp-reads button:has-text("Add")').first().click();
      const btn = page.locator('#v2-p1-share-btn');
      await btn.scrollIntoViewIfNeeded(); await btn.click();
      await expect(page.locator('#v2-sv-title')).toHaveText('Share and export options');
      expect((await page.locator('#v2-sv [data-ss]').evaluateAll((els) => els.map((e) => e.dataset.ss))).slice(0, want.length)).toEqual(want);
      await page.keyboard.press('Escape');
    }
  });

  test('Drop goal\'s result card links to the place on sydney.com or visitnsw.com in a new tab, and keeps Add and Kick again', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/wireframes/v2/drop-goal/index.html?theme=hifi&team=Wales');
    await expect(page.locator('#dg-head')).toHaveText(/(tap|click) to drop/i);
    await page.evaluate(() => { const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
    await page.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 5000 });
    const out = page.locator('#dg-r-out');
    await expect(out).toBeVisible();
    await expect(out).toHaveAttribute('target', '_blank');
    expect(await out.getAttribute('rel')).toContain('noopener');
    expect(await out.getAttribute('href')).toMatch(/^https:\/\/www\.(sydney|visitnsw)\.com\//);
    await expect(out).toHaveText(/on (sydney|visitnsw)\.com/);
    await expect(page.locator('#dg-r-save')).toBeVisible();
    await expect(page.locator('#dg-r-again')).toBeVisible();
    // The last place is kept for the page's Share card
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('v2:dg-last')).name)).toBeTruthy();
  });

  // Go beyond the match (30 Nov 2026): a row of cards that scrolls sideways, running to the screen's edge, the first card lined up
  test('Go beyond the match is a row of cards that scrolls sideways to the screen edge, each saying how far it is', async ({ page }) => {
    await home(page);
    const row = page.locator('#v2-p1-regions');
    await row.scrollIntoViewIfNeeded();
    const m = await row.evaluate((ul) => {
      const r = ul.getBoundingClientRect(), body = ul.closest('.tp-body').getBoundingClientRect(), first = ul.children[0].getBoundingClientRect(), h = document.getElementById('v2-p1-beyond-title').getBoundingClientRect();
      return { x: getComputedStyle(ul).overflowX, scrolls: ul.scrollWidth > ul.clientWidth + 1, left: Math.round(r.left - body.left), right: Math.round(body.right - r.right), firstL: Math.round(first.left), headL: Math.round(h.left),
        heights: new Set([...ul.children].map((li) => Math.round(li.getBoundingClientRect().height))).size, second: Math.round(ul.children[1].getBoundingClientRect().left) };
    });
    expect(m.x).toBe('auto');
    expect(m.scrolls).toBe(true);
    expect([m.left, m.right]).toEqual([0, 0]);        // edge to edge
    expect(m.firstL).toBe(m.headL);                   // the first card lines up with the heading
    expect(m.second).toBeLessThan(390);               // and the next one peeks
    expect(m.heights).toBe(1);                        // one height
    await expect(row.locator('h3')).toHaveCount(7);
    await expect(row.locator('.v2-p1-region-g')).toHaveCount(6);   // road trips is not a place, so it has no travel line
    await expect(row.locator('.v2-p1-region-g').first()).toContainText('2 hours by train from Central');
  });

  // The map's layers (30 Nov 2026): Ideas on from the start, Fan zones and pubs off; a pin opens its sheet, with Add under the picture
  test('the map shows ideas from the start, fan zones when switched on, and a pin opens its sheet with Add under the picture', async ({ page }) => {
    await home(page);
    await page.locator('#v2-p1-map').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-v2-layer="ideas"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-v2-layer="fans"]')).toHaveAttribute('aria-pressed', 'false');
    const shown = (k) => page.locator(`.v2-p1-dot.is-${k}:not(.is-away):not(.is-under)`);
    await expect.poll(() => shown('idea').count()).toBeGreaterThan(2);
    await expect(page.locator('.v2-p1-dot.is-spot')).toHaveCount(0);
    await page.locator('[data-v2-layer="fans"]').click();
    await expect.poll(() => shown('spot').count()).toBeGreaterThan(0);
    // a named idea opens its sheet: Add sits on the right, under the picture
    const dot = page.locator('.v2-p1-dot.is-idea:not(.is-away):not(.is-under):not(.no-l)').first();
    const key = await dot.getAttribute('data-v2-dot');
    await dot.locator('i').click();
    await expect(page.locator('#v2-p1-sh-title')).toBeFocused();
    const g = await page.evaluate(() => { const a = document.querySelector('.v2-p1-sh-row .v2-add').getBoundingClientRect(), i = document.querySelector('.v2-p1-sh-img').getBoundingClientRect(); return { right: Math.round(i.right - a.right), below: Math.round(a.top - i.bottom) }; });
    expect(g.right).toBe(0);
    expect(g.below).toBeGreaterThanOrEqual(0);
    expect(g.below).toBeLessThan(24);
    await page.locator('.v2-p1-sh-row .v2-add').click();
    await expect(page.locator('.v2-p1-sh-row .v2-add')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator(`[data-v2-dot="${key}"]`)).toBeFocused();
    await expect(page.locator(`[data-v2-dot="${key}"]`)).toHaveClass(/is-added/);
    await expect(page.locator('#v2-p1-sharecard')).toContainText('1 thing saved');
  });

  // Wrap-up 1 Dec 2026: tests for the session's changes that had none
  test('one newsletter sign-up: the page\'s updates, none in the footer', async ({ page }) => {
    await home(page);
    await expect(page.locator('#tp-news')).toHaveCount(1);
    await expect(page.locator('.tp-foot-promo')).toHaveCount(0);
  });

  test('the team grid\'s cards are one height, on a phone and on desktop', async ({ page }) => {
    for (const size of [PHONE, { width: 1440, height: 900 }]) {
      await home(page, 'reset', size);
      const hs = await page.locator('#v2-p1-pick .v2-p1-t').evaluateAll((els) => [...new Set(els.map((e) => Math.round(e.getBoundingClientRect().height)))]);
      expect(hs.length).toBe(1);
    }
  });

  test('on desktop, Your plan floats at the bottom right, 24px in from the corner', async ({ page }) => {
    await home(page, 'reset', { width: 1440, height: 900 });
    await page.locator('#tp-reads button:has-text("Add")').first().click();
    const b = page.locator('.v2-pb:not(.v2-pb--top)');
    await expect(b).toBeVisible();
    await expect(page.locator('.v2-pb--top')).toBeHidden();
    // Measured once it has settled: it slides up 12px as it appears
    await expect.poll(() => b.evaluate((e) => { const r = e.getBoundingClientRect(), p = document.getElementById('tp-phone').getBoundingClientRect(); return [Math.round(p.right - r.right), Math.round(p.bottom - r.bottom)]; })).toEqual([24, 24]);
  });

  test('Drop goal\'s team screen on desktop shows its rows of cards apart, each card full height', async ({ page }) => {
    await home(page, 'reset', { width: 1440, height: 900 });
    const play = page.locator('#tp-home-kick [data-view="kick"]').first();
    await play.scrollIntoViewIfNeeded(); await play.click();
    await expect(page.locator('#v2-ob')).toBeVisible();
    await expect.poll(() => page.locator('#v2-ob .tp-card2').first().evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(90);
  });

  test('the desktop page shows Phase 1\'s desktop layout in a narrow window', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 });
    await page.goto('/wireframes/prototype-pick-your-team-desktop.html?reset');
    const fr = page.frameLocator('#dk-frame');
    await expect(fr.locator('#v2-p1-pick .v2-p1-t').first()).toBeVisible();
    const f = page.frames().find((x) => /v2-frame/.test(x.url()));
    expect(await f.evaluate(() => [innerWidth, getComputedStyle(document.querySelector('.v2-p1-grid')).gridTemplateColumns.split(' ').length])).toEqual([1440, 6]);
  });

  // 1 Dec 2026: the sections that render, in order, on a phone and on desktop, with no team and with one
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`at ${size.width} wide the visible sections are the agreed ones, in order`, async ({ page }) => {
      await home(page, 'reset', size);
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
      await page.goto(url('team=France'));
      await expect(page.locator('#v2-p1-team-title')).toHaveText('You\u2019re following France');
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
    });
  }

  test('nothing scrolls sideways at 390 wide, with no team and with a team', async ({ page }) => {
    for (const q of ['', 'team=France', 'team=Argentina']) {
      await home(page, 'reset');
      if (q) await page.goto(url(q));
      const w = await page.evaluate(() => { const b = document.querySelector('.tp-body'); return { sw: b.scrollWidth, cw: b.clientWidth }; });
      expect(w.sw, q).toBeLessThanOrEqual(w.cw);
    }
  });
});
