// Writes dist/wireframes/last-updated.json after the build (14 Dec 2026): the time of the commit being built, so the
// reviewer frame (prototype-pick-your-team.html) can say when the prototypes last changed. Falls back to the build time
// where git has no history. public/wireframes/last-updated.json is a committed stand-in with no date (a local copy shows
// no badge), and only the built copy gets one, so a build never changes a tracked file.
import { execSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

let iso = '';
try { iso = execSync('git log -1 --format=%cI', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {}
if (!iso || Number.isNaN(Date.parse(iso))) iso = new Date().toISOString();
writeFileSync(new URL('../dist/wireframes/last-updated.json', import.meta.url), JSON.stringify({ updated: iso }) + '\n');
console.log('last-updated.json:', iso);
