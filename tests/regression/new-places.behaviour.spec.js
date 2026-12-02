// The places from the trip planner spreadsheet (3 Dec 2026): Seal Rocks and the other new day ideas, their longer trips and
// their pictures, in every prototype. Each is in the page's data, has a point on the map, and its picture is in the folder the
// page loads pictures from.
import { test, expect } from '@playwright/test';
import { existsSync } from 'node:fs';

const IDEAS = ['ncl-seal-rocks', 'ncl-port-stephens', 'ncl-the-entrance', 'syd-hawkesbury', 'syd-ku-ring-gai', 'syd-action-park', 'syd-sydney-zoo'];
const KEPT = ['ncl-nelson-bay'];   // the old Port Stephens idea stays beside the new one (agreed 2 Dec 2026)
const TRIPS = ['trip-seal-rocks-1n', 'trip-seal-rocks-2n', 'trip-port-stephens-1n', 'trip-port-stephens-2n', 'trip-the-entrance-1n',
  'trip-the-entrance-2n', 'trip-hawkesbury-2n', 'trip-byron-bay-2n', 'trip-bellingen-2n', 'trip-bowral-2n'];
const PICS = ['seal-rocks', 'port-stephens', 'the-entrance', 'hawkesbury', 'ku-ring-gai-chase-national-park', 'sydney-action-park', 'sydney-zoo', 'bowral'];
const PAGES = [
  ['Phase 1', 'prototype-pick-your-team-v2-frame.html', 'public/wireframes/assets/images/'],
  ['Phase 2', 'prototype-pick-your-team-v1-frame.html', 'public/wireframes/assets/images/'],
  ['Experimental', 'experimental/frame.html', 'public/wireframes/experimental/assets/images/'],
];

for (const [name, page_, dir] of PAGES) {
  test(`${name}: the spreadsheet's places are in its data, on its map and have pictures`, async ({ page }) => {
    await page.goto(`/wireframes/${page_}?phone&reset`);
    const d = await page.evaluate(() => ({
      dest: (window.cnDestinations || []).map((x) => x.id),
      geo: Object.keys((window.cnGeo || {}).ideas || {}),
      trips: (window.cnTrips || []).map((x) => x.id),
    }));
    for (const id of IDEAS.concat(KEPT)) {
      expect(d.dest, `${id} in the ideas`).toContain(id);
      expect(d.geo, `${id} on the map`).toContain(id);
    }
    for (const id of TRIPS) expect(d.trips, `${id} in the trips`).toContain(id);
    for (const pic of PICS) expect(existsSync(dir + pic + '.webp'), `${pic}.webp in ${dir}`).toBe(true);
  });
}
