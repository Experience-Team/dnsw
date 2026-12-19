// Version 2, Phase 1 (29 Nov 2026): one scrolling page that rewrites itself around the team picked. Order, personalising in place,
// Pick a team, a team with no NSW match, the map and match list, Drop goal's result link, and Share (v2/v2-phase1.js).
import { test, expect, settled, fanClick } from './helpers.js';

const V2 = '/wireframes/prototype-pick-your-team-v2-frame.html';
const url = (extra = '') => `${V2}?${['phone', 'theme=hifi', extra].filter(Boolean).join('&')}`;
const PHONE = { width: 390, height: 844 };

async function home(page, extra = 'reset', size = PHONE) {
  await page.setViewportSize(size);
  await page.goto(url(extra));
  await expect(page.locator('#v2-p1-team')).toBeAttached();
  await expect(page.locator('#v2-wm-list > li').first()).toBeAttached();
}
const pick = (page, team) => page.locator(`#v2-p1-pick [data-v2-team="${team}"]`);
const rows = (page) => page.locator('#v2-wm-list > li.v2-wm-m');
const bodyTop = (page) => page.evaluate(() => document.querySelector('.tp-body').scrollTop);
// The sections that actually render on Home, in order, and the order agreed for Phase 1 (1 Dec 2026)
const SHOWN = () => [...document.querySelectorAll('#tp-home > *')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 0).map((el) => el.id || (el.matches('.tp-home-hero') ? 'hero' : el.tagName === 'FOOTER' ? 'footer' : el.className));
const ORDER = ['hero', 'tp-home-welcome', 'v2-p1-team', 'v2-wm', 'tp-home-reads', 'v2-p1-beyond', 'v2-soc', 'tp-home-kick', 'tp-home-glance', 'tp-home-faq', 'tp-home-share', 'tp-home-news', 'footer'];

test.describe('Version 2, Phase 1: one page that rewrites itself around the team', () => {
  test('the sections run in order, and the retired ones are gone from the page', async ({ page }) => {
    await home(page);
    // What renders, not what lacks the hidden attribute: a layout rule can show a hidden section (1 Dec 2026)
    expect(await page.evaluate(SHOWN)).toEqual(ORDER);
    // Removed on 1 Dec 2026, not hidden: the first planner sections and Make more of match day
    await expect(page.locator('#tp-home-plan, #tp-home-where, #v2-p1-venues')).toHaveCount(0);
    // The hero carries the slogan and the dates
    await expect(page.locator('#tp-home-h1')).toHaveText('Welcome to The Third Half');   // the one visible h1 is the welcome block's (30 Nov 2026)
    await expect(page.locator('.tp-home-hero .tp-event')).toContainText('1 Oct');
    await expect(page.locator('#v2-p1-nsw')).toHaveCount(0);   // the hero's match count line, removed 2 Dec 2026
  });

  // The page loads once (2 Dec 2026): the Drop goal demo read its empty src as this page's address and began loading a second
  // copy of the whole page, cut off a moment later. Its own page is the only other one that loads.
  test('the page loads once: no second copy of it starts in the Drop goal demo', async ({ page }) => {
    const pages = [], failed = [];
    page.on('request', (r) => { if (r.resourceType() === 'document') pages.push(new URL(r.url()).pathname); });
    page.on('requestfailed', (r) => failed.push(r.url()));
    await home(page);
    await expect(page.locator('#v2-demo-frame')).toHaveAttribute('src', /\?demo&team=Australia$/);
    await expect.poll(() => pages.filter((x) => /v2\/drop-goal\/index\.html$/.test(x)).length).toBe(1);
    expect(pages.filter((x) => /prototype-pick-your-team-v2-frame\.html$/.test(x))).toHaveLength(1);
    expect(failed).toEqual([]);
  });

  test('Some Post-Match Highlights follows the match map, says what Add is for, and is the same whichever team is picked', async ({ page }) => {
    await home(page);
    await expect(page.locator('#tp-home-reads .tp-home-intro')).toHaveText('Ideas for your trip. Tap Add on any you\'d like to keep in your plan.');
    const titles = () => page.locator('#tp-reads .tp-read-t').allInnerTexts();
    const before = await titles();
    await pick(page, 'France').click();
    await expect(page.locator('#v2-p1-team')).toContainText('France');
    expect(await titles()).toEqual(before);
  });

  test('with no team every section still works and shows everything', async ({ page }) => {
    await home(page);
    await expect(page.locator('#v2-p1-pick [data-v2-team]')).toHaveCount(24);
    // the team fan (16 Dec 2026, Figma 651:2432): one card per team, each with its code, and a search
    await expect(page.locator('#v2-p1-pick .tf-card .tf-code')).toHaveCount(24);
    await expect(page.locator('#v2-p1-pick .tf-find-in')).toHaveAttribute('placeholder', 'Find a team');
    await expect(page.locator('#v2-p1-quiet')).toHaveText('No team? Everything below works without one.');
    await expect(rows(page)).toHaveCount(17);
    await expect(page.locator('#v2-p1-regions > li')).toHaveCount(7);
    await expect(page.locator('#v2-wm-map .v2-wm-pin:not(.is-off)')).toHaveCount(3);
    // With no team: no filters; the later rounds are always listed and the city buttons wait for the full screen map (14 Dec 2026)
    await expect(page.locator('#v2-wm-filters [data-v2-wm-whose]')).toHaveCount(0);
    await expect(page.locator('[data-v2-wm-later]')).toHaveCount(0);
    await expect(page.locator('#v2-wm-map .v2-wm-jump')).toBeHidden();
    // Each row: date, teams, venue and city, kick-off in Sydney time; the later rounds read teams to be decided
    await expect(rows(page).first()).toContainText('Sun 3 Oct');
    await expect(rows(page).first()).toContainText('Japan v Samoa');
    await expect(rows(page).first()).toContainText('Newcastle Stadium, Newcastle');
    await expect(rows(page).first()).toContainText('12:15pm Sydney time');
    await expect(rows(page).nth(9)).toContainText('Teams to be decided');
    // A quiet link to the official site per match, in a new tab
    const tix = rows(page).first().locator('a.v2-wm-m-tix');
    await expect(tix).toHaveText(/Tickets on the official site/);
    await expect(tix).toHaveAttribute('target', '_blank');
    expect(await tix.getAttribute('rel')).toContain('noopener');
  });

  test('one tap picks a team: the grid stays with the team marked, their card follows, and the section heading stays in view', async ({ page }) => {
    await home(page);
    await pick(page, 'France').scrollIntoViewIfNeeded();
    await pick(page, 'France').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following France');
    await expect(page.locator('#v2-p1-pick [data-v2-team]')).toHaveCount(24);
    await expect(pick(page, 'France')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#v2-p1-change')).toHaveCount(0);                    // no Change: a tap on another team switches
    expect(await page.evaluate(() => document.getElementById('v2-p1-card').getBoundingClientRect().top > document.querySelector('#v2-p1-pick .tf-fan').getBoundingClientRect().bottom)).toBe(true);
    await expect(pick(page, 'France')).toBeFocused();
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById('v2-p1-team-title').getBoundingClientRect().top - document.querySelector('.tp-body').getBoundingClientRect().top))).toBeLessThan(140);
    await expect(page.locator('#v2-p1-pick .v2-p1-pms').first()).toContainText('France v Samoa');
    await expect(page.locator('#v2-p1-quiet')).toBeHidden();                       // "No team?" goes once a team is picked
    // Their card counts down to their next NSW match; the change is in view at the map, so there is no toast (check 11)
    await expect(page.locator('#v2-p1-card')).toContainText(/Next in NSW\s*\d+ days to France v Samoa/);
    await expect(page.locator('.tp-toast')).toBeHidden();
    // The sections that change say so in their heading; Go beyond the match does not change
    for (const id of ['v2-wm-title', 'tp-home-kick-title']) await expect(page.locator(`#${id} .v2-p1-for`)).toHaveText(', For France');   // the comma is for screen readers only
    await expect(page.locator('#v2-p1-beyond-title .v2-p1-for')).toHaveCount(0);
    // The map and list follow: their match, their chip, and the picker's own state
    await expect(page.locator('#v2-wm-filters [aria-pressed="true"]')).toHaveText('France’s matches');
    await expect(rows(page)).toHaveCount(9);   // their match, then the 8 later rounds (always listed, 14 Dec 2026)
    await expect(rows(page).first()).toHaveClass(/is-yours/);
    expect(await page.evaluate(() => window.v2Picker.state.picked)).toEqual(['France']);
    // Their matches in one list by date, each tagged In NSW or Interstate (30 Nov 2026)
    expect(await page.locator('#v2-p1-pick .v2-p1-h3').allInnerTexts()).toEqual(['France’s matches']);
    expect(await page.locator('#v2-p1-pick .v2-p1-pm-d').allInnerTexts()).toEqual(['Sat 2 Oct', 'Sat 9 Oct', 'Sun 17 Oct']);
    expect(await page.locator('#v2-p1-pick .v2-p1-tag').allInnerTexts()).toEqual(['INTERSTATE', 'INTERSTATE', 'IN NSW']);
  });

  // 3 Dec 2026, after testing: a tester tapped their team again to unselect it and nothing happened. Their team again drops it, as
  // Follow no team does, and focus stays on the team
  test('a tap on the team picked unselects it, and Follow no team is still there', async ({ page }) => {
    await home(page);
    await pick(page, 'Scotland').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following Scotland');
    await expect(page.locator('[data-v2-clear]')).toHaveText('Follow no team');
    await pick(page, 'Scotland').scrollIntoViewIfNeeded();
    await pick(page, 'Scotland').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(pick(page, 'Scotland')).toHaveAttribute('aria-pressed', 'false');
    await expect(pick(page, 'Scotland')).toBeFocused();
    expect(await page.evaluate(() => window.v2Picker.state.picked)).toEqual([]);
    await expect(rows(page)).toHaveCount(17);
    await pick(page, 'Scotland').click();   // and again picks it
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following Scotland');
  });

  test('one tap on another team switches, and Follow no team drops it without moving the page', async ({ page }) => {
    await home(page);
    await pick(page, 'France').click();
    await pick(page, 'Japan').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following Japan');
    expect(await page.evaluate(() => window.v2Picker.state.picked)).toEqual(['Japan']);   // one team, the old pick replaced
    await expect(rows(page)).toHaveCount(await page.evaluate(() => window.v2Picker.teams['Japan'].nsw) + 8);   // and the later rounds
    await page.locator('[data-v2-clear]').scrollIntoViewIfNeeded();
    const before = await bodyTop(page);
    await page.locator('[data-v2-clear]').click();
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    expect(Math.abs((await bodyTop(page)) - before)).toBeLessThanOrEqual(2);
    await expect(rows(page)).toHaveCount(17);
    expect(await page.evaluate(() => window.v2Picker.state.picked)).toEqual([]);
  });

  // Where to watch in NSW (the fan festivals FAQ) is hidden in Phase 1 until there is fan zone data (3 Dec 2026, asked for)
  test('a team with no NSW match says so and lists its matches with their cities, with no fan zones or fan festivals', async ({ page }) => {
    await home(page);
    await pick(page, 'Argentina').click();
    await expect(page.locator('#v2-p1-pick .v2-p1-inter')).toHaveText('Argentina play interstate.');
    const list = page.locator('#v2-p1-pick .v2-p1-pms li');
    await expect(list).toHaveCount(3);
    await expect(list.first()).toContainText('Brisbane');
    await expect(page.locator('#v2-p1-pick [data-v2-p1-faq]')).toHaveCount(0);
    // Nothing is blocked: the map and list show every NSW match, and say why
    await expect(rows(page)).toHaveCount(17);
    await expect(page.locator('#v2-wm-count')).toContainText('Argentina have no matches in NSW');
    await expect(page.locator('#v2-wm-map .v2-wm-pin:not(.is-off)')).toHaveCount(3);
    // No invented fan zone venues: the page names none
    await expect(page.locator('#v2-p1-pick')).not.toContainText(/fan zone at|fan zone,/i);
  });

  test('a shared link with a team in it, and a returning visitor, land already personalised', async ({ page }) => {
    await home(page);                          // a first visit, then the link as it arrives (a link carries no reset)
    await page.goto(url('team=France'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following France');
    await expect(page.locator('#v2-p1-pick [data-v2-team]')).toHaveCount(24);   // the grid stays, the team marked (1 Dec 2026)
    await expect(pick(page, 'France')).toHaveAttribute('aria-pressed', 'true');
    expect(await bodyTop(page)).toBeLessThan(5);                                  // a link lands at the top: only a tap here goes to the card
    await expect(rows(page)).toHaveCount(9);
    // The pick is kept: a reload without the link is still France
    await page.goto(url());
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following France');
    // Names are matched without regard to case, and a name that is not a team is ignored
    await home(page);
    await page.goto(url('team=japan'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following Japan');
    await home(page);
    await page.goto(url('team=Atlantis'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
  });

  test('picking animates the change, and with reduced motion it switches without animation', async ({ page }) => {
    await home(page);
    await pick(page, 'Italy').scrollIntoViewIfNeeded();
    await pick(page, 'Italy').click();
    expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following Italy');
    await expect.poll(() => page.evaluate(() => document.getAnimations().filter((a) => !(a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('.tp-ticker, .tp-tk'))).length), { timeout: 5000 }).toBe(0);   // the first change has settled (the hero's ticker and At a glance's bands run on, 15 Dec 2026)
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => window.v2P1.setTeam('Japan'));
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following Japan');
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.target && /v2-p1|v2-wm/.test(a.effect.target.className + a.effect.target.id)).length)).toBe(0);
  });

  test('Drop goal keeps needing a team, and everything else on the page does not', async ({ page }) => {
    await home(page);
    // No team: every part of the page is present and working; only the game asks for one
    await expect(page.locator('#v2-wm')).toBeVisible();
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
    await expect(card).toContainText('Your plan');
    await expect(card).toContainText('Nothing in it yet. Pick a team and their matches come in, or add articles, ideas and places from this page.');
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
    // whose plan it is: the team's flag beside the count, inside the tinted panel, which has no line (3 Dec 2026)
    await expect(card.locator('.v2-p1-sc-fl')).toHaveAttribute('alt', 'Australia');
    expect(await card.evaluate(e => getComputedStyle(e).borderTopWidth)).toBe('0px');
    await expect(card.locator('#v2-p1-share-btn')).toHaveCount(1);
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
    await page.locator('#v2-ss-link').click();
    await expect(page.locator('#v2-ss-toast')).toHaveText('Link copied. It opens this plan as it is now.');   // the toast stays with the sheet
    await expect(page.locator('#v2-ss-link')).toHaveClass(/is-copied/);
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(link).toMatch(/[?&]plan=/);
    const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const q = await other.newPage();
    await q.goto(link);
    await expect(q.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(q.locator('#v2-p1-team-intro')).toHaveText('You’re following France');
    await expect(q.locator('#v2-p1-sharecard')).toContainText('1 thing saved');
    expect(await q.evaluate(() => location.search)).not.toContain('plan=');   // the code comes off the address
    await other.close();
  });

  // The Share row on phones only (1 Dec 2026) is tested with the shared component, in shared-components.behaviour.spec.js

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
  // The map and its layers are the shared component's (where-the-matches.behaviour.spec.js); this is the page's side: an idea added
  // from a pin's sheet goes in Your plan, and Take your plan with you counts it
  // Go beyond the match (2 Dec 2026): a region's Add puts it in Your plan, as a region, and it is kept after a reload
  test('a region added from Go beyond the match is in Your plan, and kept after a reload', async ({ page }) => {
    await home(page);
    const add = page.locator('#v2-p1-beyond [data-v2-add="region:blue-mountains"]');
    await add.scrollIntoViewIfNeeded();
    await add.click();
    await expect(add).toHaveAttribute('aria-pressed', 'true');
    await expect(add).toHaveAccessibleName('Added to your plan: Blue Mountains. Press to remove it');
    await expect(page.locator('#v2-p1-sharecard')).toContainText('1 thing saved');
    await page.reload();
    await expect(page.locator('#v2-p1-beyond [data-v2-add="region:blue-mountains"]')).toHaveAttribute('aria-pressed', 'true');
    await page.locator('#v2-p1-beyond [data-v2-add="region:blue-mountains"]').click();
    await expect(page.locator('#v2-p1-beyond [data-v2-add="region:blue-mountains"]')).toHaveAttribute('aria-pressed', 'false');
  });

  test('an idea added from the map counts in Take your plan with you', async ({ page }) => {
    await home(page);
    const id = await page.evaluate(() => (window.cnDestinations || []).filter((d) => window.cnGeo.ideas[d.id])[0].id);
    await page.evaluate((k) => window.v2MatchesSheet.open('idea:' + k), id);
    await page.locator('.v2-is-row .v2-add').click();
    await expect(page.locator('.v2-is-row .v2-add')).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#v2-p1-sharecard')).toContainText('1 thing saved');
  });

  // Wrap-up 1 Dec 2026: tests for the session's changes that had none
  test('one newsletter sign-up: the page\'s updates, none in the footer', async ({ page }) => {
    await home(page);
    await expect(page.locator('#tp-news')).toHaveCount(1);
    await expect(page.locator('.tp-foot-promo')).toHaveCount(0);
  });

  test('the team fan: the name behind follows the card pointed at, stays for one team picked and goes with none; the search keeps only matches on a phone', async ({ page }) => {
    await home(page, 'reset', { width: 1440, height: 900 });
    const bg = page.locator('#v2-p1-pick .tf-bg-t');
    await expect(bg).toHaveText('');
    const wal = pick(page, 'Wales');
    await wal.scrollIntoViewIfNeeded();
    const pt = await wal.evaluate((el) => { const r = el.getBoundingClientRect(); for (let y = r.top + 6; y < r.bottom; y += 6) for (let x = r.left + 6; x < r.right; x += 6) { const a = document.elementFromPoint(x, y); if (a && a.closest('.tf-card') === el) return { x, y }; } return null; });
    await page.mouse.move(pt.x, pt.y, { steps: 4 });
    await expect(bg).toHaveText('Wales');
    await page.mouse.click(pt.x, pt.y);
    await page.mouse.move(5, 5);
    await expect(bg).toHaveText('Wales');                // one team picked: its name stays
    await home(page, 'reset', PHONE);
    await page.locator('#v2-p1-pick .tf-find-in').fill('new');
    await expect(page.locator('#v2-p1-pick .tf-li:visible')).toHaveCount(1);
    await expect(page.locator('#v2-p1-pick .tf-bg-t')).toHaveText('New Zealand');
    await page.locator('#v2-p1-pick .tf-find-in').press('Enter');
    await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
    await expect(page.locator('#v2-p1-team-intro')).toHaveText('You’re following New Zealand');
    await expect(page.locator('#v2-p1-pick .tf-find-in')).toHaveValue('');
    expect(await page.evaluate(() => { const b = document.querySelector('#tp-phone .cn-body'); return b.scrollWidth - b.clientWidth; })).toBeLessThanOrEqual(0);
  });

  test('on desktop, Your plan floats at the bottom right, 20px in from the corner', async ({ page }) => {
    await home(page, 'reset', { width: 1440, height: 900 });
    await page.locator('#tp-reads button:has-text("Add")').first().click();
    const b = page.locator('.v2-pb:not(.v2-pb--top)');
    await expect(b).toBeVisible();
    await expect(page.locator('.v2-pb--top')).toBeHidden();
    // the button rises 12px into place when it first shows, so measure once it has settled
    await expect.poll(() => b.evaluate((e) => { const r = e.getBoundingClientRect(), p = document.getElementById('tp-phone').getBoundingClientRect(); return [Math.round(p.right - r.right), Math.round(p.bottom - r.bottom)]; })).toEqual([20, 20]);   // --space-5 is Figma's 20 (hi-fi catch-up, 15 Dec 2026)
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
    await expect(fr.locator('#v2-p1-pick .tf-card').first()).toBeVisible();
    const f = page.frames().find((x) => /v2-frame/.test(x.url()));
    expect(await f.evaluate(() => [innerWidth, getComputedStyle(document.querySelector('.tf-li')).position])).toEqual([1440, 'absolute']);   // the desktop fan
  });

  // 1 Dec 2026: the sections that render, in order, on a phone and on desktop, with no team and with one
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`at ${size.width} wide the visible sections are the agreed ones, in order`, async ({ page }) => {
      await home(page, 'reset', size);
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
      const total = await page.evaluate(() => window.v2Articles.grid().length);
      expect(total).toBeGreaterThan(0);
      await expect(page.locator('#tp-reads .tp-read-a:visible')).toHaveCount(total);
      await page.goto(url('team=France'));
      await expect(page.locator('#v2-p1-team-title')).toHaveText('Plan your third half');
      await expect(page.locator('#v2-p1-team-intro')).toHaveText('You\u2019re following France');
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

  // Fan zones and pubs wait for their data behind one switch, window.v2Fans (9 Dec 2026, handoff step 4; contract §22). Off in
  // Phase 1; turned on, every part that needs it appears with no new component copies; on with no records, it stays off.
  for (const [name, on, empty] of [['off, as shipped', false, false], ['on, with records', true, false], ['on, with no records', true, true]]) {
    test(`fan zones and pubs follow the one switch: ${name}`, async ({ page }) => {
      await page.route(`**${V2}*`, async (route) => {
        const res = await route.fetch();
        let html = await res.text();
        if (on) html = html.replace('window.v2Fans = false;', 'window.v2Fans = true;');
        if (empty) html = html.replace('<script src="v2/v2-fanspots.js"></script>', '<script>window.v2FanSpots = [];</script>');
        await route.fulfill({ response: res, body: html });
      });
      await home(page);
      const shown = on && !empty;
      expect(await page.evaluate(() => window.v2Fans === true)).toBe(shown);
      await expect(page.locator('#tp-home-glance .tp-fr--orange')).toHaveCount(shown ? 1 : 0);
      await expect(page.locator('[data-v2-wm-layer="fans"]')).toHaveCount(shown ? 1 : 0);
      expect(await page.evaluate(() => window.TP_ARTICLES.some((a) => a.slug === 'fan-zones'))).toBe(shown);
      await expect(page.locator('#tp-faq').getByText('Will there be fan festivals?')).toHaveCount(shown ? 1 : 0);
    });
  }
});

test('tapping a search result switches teams in one update and restores the full picker', async ({ page }) => {
  await home(page, 'reset&team=France');
  await page.evaluate(() => {
    window.teamUpdates = [];
    document.querySelector('#tp-phone').addEventListener('tp:state', () => {
      window.teamUpdates.push([...window.v2Picker.state.picked]);
    });
  });
  const search = page.locator('#v2-p1-pick .tf-find-in');
  await search.fill('new');
  await pick(page, 'New Zealand').click();
  await expect(search).toHaveValue('');
  await expect(pick(page, 'France')).toBeVisible();
  await expect(pick(page, 'New Zealand')).toBeFocused();
  expect(await page.evaluate(() => window.teamUpdates)).toEqual([['New Zealand']]);
  await pick(page, 'New Zealand').press('Enter');
  expect(await page.evaluate(() => window.teamUpdates)).toEqual([['New Zealand'], []]);
});

test('desktop frames the first team and holds the fan on switch and deselection', async ({ page }) => {
  await home(page, 'reset', { width: 1440, height: 900 });
  const fan = page.locator('#v2-p1-pick .tf-fan');
  await fanClick(page, pick(page, 'France'));
  await settled(page, '#v2-p1-pick');
  await expect(page.locator('#v2-p1-pick .tf-find')).not.toBeInViewport();
  const highest = await fan.locator('.tf-card').evaluateAll(cards => Math.min(...cards.map(card => card.getBoundingClientRect().top)));
  expect(Math.abs(highest)).toBeLessThan(2);
  await fan.evaluate(el => el.closest('.cn-body').scrollBy({ top: -210, behavior: 'instant' }));
  const before = (await fan.boundingBox()).y;
  expect(before).toBeGreaterThan(150);
  for (const selected of [true, false]) {
    await pick(page, 'Australia').press('Enter');
    await expect(pick(page, 'Australia')).toHaveAttribute('aria-pressed', String(selected));
    await settled(page, '#v2-p1-pick');
    expect(Math.abs((await fan.boundingBox()).y - before)).toBeLessThan(2);
  }
});
