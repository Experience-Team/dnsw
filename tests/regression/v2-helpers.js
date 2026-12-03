// Version 2 (Phase 1): what its spec files share (2 Dec 2026, when v2.behaviour.spec.js was split by area so parallel
// sessions rarely edit the same file). The page, its address, and the helpers that open the game, kick, read its state
// and set up Your plan.
import { expect, SIZES } from './helpers.js';

export const V2 = '/wireframes/prototype-pick-your-team-v2-frame.html';
export const v2url = (theme, extra = '') => `${V2}?${['phone', theme && `theme=${theme}`, extra].filter(Boolean).join('&')}`;

// Drop goal (v2/drop-goal/), in a frame, opened over the whole screen from Home. The picked teams are Home's picks
// (the team cards' saved state, filed under v2:); ?view=kick opens the game straight away
export const frameOf = (page) => page.frame({ url: /drop-goal\/index\.html(?!\?demo)/ });
export async function openGame(page, team) {
  await page.setViewportSize({ width: 390, height: SIZES[390] });
  await page.goto(v2url('hifi'));
  await page.evaluate((t) => { if (t) localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: t.split(',') })); else localStorage.removeItem('tp-pick-v1'); }, team || '');
  await page.evaluate(() => localStorage.setItem('v2ob-seen', '1'));   // past the first-time onboarding (tested on its own below)
  await page.goto(v2url('hifi', 'view=kick'));
  await expect(page.locator('#v2-play')).toBeVisible();
  await expect(page.frameLocator('#v2-game').locator('#dg-head')).toHaveText(/(tap|click) to drop/i);
  return frameOf(page);
}
// Two key presses, the second at the given time after the first (seconds), timed inside the game
export const kickAt = (frame, sec) => frame.evaluate((ms) => {
  const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true }));
  k(); setTimeout(k, ms);
}, Math.round(sec * 1000));

// Result screen, See the places and Save (docs/drop-goal-brief.md, Result screen and Places)
export const inGame = (page) => page.frameLocator('#v2-game');
// In the page the game no longer shows See the places (Home has Or see all the places); the list itself is still
// the game's, so these checks open it the way the button did
export const seePlaces = (page, id) => frameOf(page).evaluate((i) => document.getElementById(i).click(), id || 'dg-see');
export async function score(page, f) {
  await kickAt(f, 0.76);
  await f.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 5000 });
  // the card has arrived: it waits invisible for a moment before it rises, and a click then could land as it moves
  await f.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))));
}

// How to play: the game playing itself in Home's Play section (24 Nov)
export const demoOf = (page) => page.frame({ url: /drop-goal\/index\.html\?demo&/ });   // Home's snippet (?demo&team=), not the onboarding's (?demo=taps)
// The team screen and the practice kick (24 Nov, the practice-kick brief). These run with a mouse, so the game says
// Click; the touch test is below
// The way into the game from Home: the how-to-play picture (Play now was removed on 3 Dec 2026)
export const playNow = (page) => page.locator('#v2-demo-hit');
export const game = (page) => frameOf(page);
export const state = (f) => f.evaluate(() => ({ phase: window.__dg2.phase(), practice: window.__dg2.practice(), head: document.getElementById('dg-head').textContent,
  hint: document.getElementById('dg-hint').textContent, goals: window.__dg2.goals(), place: window.__dg2.place(), rot: sessionStorage.getItem('v2:dg-rotation') }));
export const pitchClick = async (page) => { const b = await page.locator('#v2-game').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height * 0.55); };

// 24 Nov, the afternoon's changes: Home's order, the header, Or see all the places, Back, the practice kick, the
// typed caption, the poster, and Your plan (v2/v2-saved.js)
export const WIDE = { width: 1440, height: 900 };   // the desktop website: the same address on a wide window
export const PHONE = { width: 390, height: SIZES[390] };
// The game open for a team at any window size (openGame above is the phone)
export async function openGameAt(page, team, size) {
  await page.setViewportSize(size);
  await page.goto(v2url('hifi'));
  await page.evaluate((t) => { localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: t.split(',') })); localStorage.setItem('v2ob-seen', '1'); }, team);
  await page.goto(v2url('hifi', 'view=kick'));
  await expect(page.locator('#v2-play')).toBeVisible();
  await expect(inGame(page).locator('#dg-head')).toHaveText(/(tap|click) to drop/i);
  return frameOf(page);
}
// A card opened without a kick, for the checks that are about the card and not the goal
export const showCard = (f, id, team) => f.evaluate(([i, t]) => {
  const p = window.DG2Places.concat(window.DG2Parties).find((x) => x.id === i);
  window.DG2Result.open(p, [t], () => {});
  return Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {})));
}, [id, team]);
// Your plan floats at the bottom right on a phone and on desktop (30 Nov 2026); the header's copy stays hidden
export const planBtn = (page, where) => page.locator(where === 'header' ? '.v2-pb--top' : '.v2-pb:not(.v2-pb--top)');
export const sheet = (page) => page.locator('#v2-sv');
// Home with things already in Your plan: articles by their place in the list, places and watch parties by id
export async function homeWithPlan(page, { arts = 0, kicks = [], team = '' } = {}, size = PHONE) {
  await page.setViewportSize(size);
  await page.goto(v2url('hifi'));
  await page.evaluate(([n, ks, t]) => {
    const added = window.TP_ARTICLES.slice(0, n).map((a) => ({ id: 'v2art:' + a.slug, kind: 'v2art', title: a.title, day: '', unplaced: true, art: a.slug }));
    ks.forEach((id) => { const p = window.DG2Places.concat(window.DG2Parties).find((x) => x.id === id); added.push({ id: 'kick:' + id, kind: 'kick', title: p.name, day: '', unplaced: true, kick: { place: id, host_city: p.host_city } }); });
    localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: t ? [t] : [], added }));
  }, [arts, kicks, team]);
  await page.reload();
}
