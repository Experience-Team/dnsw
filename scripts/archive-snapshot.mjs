#!/usr/bin/env node
// Archives one prototype of the viewer as a frozen copy: public/wireframes/archive/<date>/<name>/. The inverse of
// restore-archive.mjs.
//
//   npm run archive:snapshot -- 2026-12-20/phase-1 --phase 1             take Phase 1
//   npm run archive:snapshot -- 2026-12-20/phase-2 --phase 2             take Phase 2 (the folder experimental/)
//   npm run archive:snapshot -- 2026-12-20/phase-1 --phase 1 --dry-run   say what would be copied, change nothing
//   --note "..."   the line under its name on the archive page (default: "As it stood on <date>.")
//
// The snapshot is the committed state of public/wireframes at HEAD (the working files must be clean, so the sourceCommit
// in archive.json is true). It holds every file the prototype's page loads (found by following the page's scripts and
// styles and the files they name), the prototype's own folder whole, the viewer cut down to that prototype alone (archive
// only), and archive.json with a checksum per file. The page gets a block in its <head> that files its saved state under
// its own prefix, so it never reads or changes the working prototype's picks. restore-archive.mjs takes that block out again.
// After a snapshot, public/wireframes/archive/index.html gets one more entry (the only archive file that ever changes).
// Until 4 Dec 2026 it could take only the old Phase 2 (prototype-pick-your-team-v1-frame.html, archived that day); it now
// reads which prototype from PROTOTYPES below, so add a line there when the viewer gains a tab.
// Hidden test options: --root <dir> reads the wireframes from another folder (for example a git archive of an older
// commit), --out <dir> writes there, --commit <sha> names the source commit, --no-index leaves archive/index.html alone.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execSync } from 'node:child_process';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i > -1 ? args[i + 1] : undefined; };
const dry = flag('--dry-run');
const which = args.find((a, i) => !a.startsWith('--') && !['--root', '--out', '--commit', '--phase', '--note'].includes(args[i - 1]));
const fail = (m) => { console.error(m); process.exit(1); };
if (!which || !/^\d{4}-\d{2}-\d{2}\/[\w-]+$/.test(which)) fail('Say what to call it and which prototype, for example: npm run archive:snapshot -- 2026-12-20/phase-1 --phase 1');
// The viewer's prototypes: the tab's address (?phase=), its number inside the viewer (data-version, #sh-f<n>), its page, the
// folder that is all its own (copied whole, as the page builds some names in code), and its tag on the archive page
const PROTOTYPES = {
  '1': { name: 'Phase 1', n: 2, page: 'prototype-pick-your-team-v2-frame.html', own: 'v2', tag: ['reduced', 'Reduced functionality'] },
  '2': { name: 'Phase 2', n: 3, page: 'experimental/frame.html', own: 'experimental', tag: ['full', 'Full functionality'] },
};
const PH = opt('--phase'), PROTO = PROTOTYPES[PH];
if (!PROTO) fail(`Say which prototype with --phase: ${Object.entries(PROTOTYPES).map(([k, p]) => `${k} (${p.name})`).join(' or ')}.`);
const [DATE, NAME] = which.split('/');
const WIRE = resolve(opt('--root') || join(REPO, 'public', 'wireframes'));
const OUTWIRE = resolve(opt('--out') || join(REPO, 'public', 'wireframes'));
const SNAP = join(OUTWIRE, 'archive', DATE, NAME);
if (existsSync(SNAP)) fail(`public/wireframes/archive/${which} already exists. A snapshot is never overwritten: pick another name.`);
const git = (c) => execSync(`git ${c}`, { cwd: REPO, encoding: 'utf8' }).trim();
const commit = opt('--commit') || git('rev-parse --short HEAD');
if (!opt('--root') && git("status --porcelain -- public/wireframes ':(exclude)public/wireframes/archive'")) fail('public/wireframes has uncommitted changes. Commit them first, so the snapshot is the commit it says it is from.');

const FRAME = PROTO.page, VIEWER = 'prototype-pick-your-team.html';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const [Y, M, D] = DATE.split('-').map(Number), HUMAN = `${D} ${MONTHS[M - 1]} ${Y}`;
const PREFIX = `arc-${DATE}-${NAME}:`;

// 1. Every file the page loads: its scripts and styles, and the files they name (images, fonts, flags, data)
const ASSET = 'js|mjs|css|webp|jpe?g|png|svg|gif|woff2?|mp3|mp4|json|ico|txt';
const QUOTED = new RegExp('["\'`]([^"\'`\\n<>]{1,200}\\.(?:' + ASSET + '))(?:[?#][^"\'`\\n]*)?["\'`]', 'gi');
const CSSURL = /url\(\s*['"]?([^)'"]+?)['"]?\s*\)/gi;
const inside = (p) => { const r = relative(WIRE, p); return r && !r.startsWith('..') && !r.split(sep).includes('archive'); };
const wanted = new Set([FRAME]), queue = [FRAME];
function resolveRef(token, from) {
  if (/^(https?:|data:|\/\/|#)/.test(token)) return null;
  let t; try { t = decodeURIComponent(token); } catch { t = token; }
  for (const base of [dirname(join(WIRE, from)), WIRE]) {
    const p = resolve(base, t.replace(/^\.?\//, ''));
    if (inside(p) && existsSync(p) && statSync(p).isFile() && !/\.(md|html)$/i.test(p)) return relative(WIRE, p).split(sep).join('/');
  }
  return null;
}
// The viewer's own styles (shared.css, themes/hifi.css), which the viewer page loads before any frame, followed like the
// page's own files, so the fonts and pictures they name come too
for (const tok of [...readFileSync(join(WIRE, VIEWER), 'utf8').matchAll(/<link[^>]+href="([^"]+\.css)"/g)].map((m) => m[1])) { const r = resolveRef(tok, VIEWER); if (r && !wanted.has(r)) { wanted.add(r); queue.push(r); } }
while (queue.length) {
  const f = queue.shift();
  if (!/\.(html|css|js|mjs)$/i.test(f)) continue;
  const text = readFileSync(join(WIRE, f), 'utf8');
  const found = [];
  for (const re of [QUOTED, CSSURL]) { re.lastIndex = 0; let m; while ((m = re.exec(text))) found.push(m[1]); }
  for (const tok of found) { const r = resolveRef(tok, f); if (r && !wanted.has(r)) { wanted.add(r); queue.push(r); } }
}
// Pictures and flags are often named without a folder or extension (data-img="Newcastle baths", a flag by its code),
// and the page adds assets/images/ and .webp or .jpg itself: any picture in those folders whose name appears as a quoted
// string in a file the page loads comes too
const loaded = [...wanted].filter((f) => /\.(html|css|js|mjs)$/i.test(f)).map((f) => readFileSync(join(WIRE, f), 'utf8')).join('\n');
function walk(dir) { const out = []; for (const n of readdirSync(join(WIRE, dir))) { const rel = `${dir}/${n}`, st = statSync(join(WIRE, rel)); if (st.isDirectory()) out.push(...walk(rel)); else out.push(rel); } return out; }
for (const dir of ['assets/images', 'flags']) {
  if (!existsSync(join(WIRE, dir))) continue;
  for (const f of walk(dir)) {
    if (wanted.has(f) || !/\.(webp|jpe?g|png|svg|gif)$/i.test(f)) continue;
    const base = f.split('/').pop().replace(/\.[^.]+$/, '');
    if (['"', "'", '`'].some((q) => loaded.includes(q + base + q) || loaded.includes(q + f + q))) wanted.add(f);
  }
}
// The prototype's own folder comes whole, without the notes: the page builds some names in code (a flag per team) and opens
// its own copy of Drop goal in a frame, which the search above cannot see (4 Dec 2026)
if (existsSync(join(WIRE, PROTO.own))) for (const f of walk(PROTO.own)) if (!/\.md$/i.test(f)) wanted.add(f);
const files = [...wanted].sort();

// 2. The page, with its saved state filed under its own prefix
const BLOCK = `<!-- archive:start: added when this copy was archived (${HUMAN}); scripts/restore-archive.mjs takes it out again -->
<script>/* Archived copy of ${PROTO.name}, ${HUMAN}. Every key this page reads or writes in this browser's storage (local and
   session) is filed under ${PREFIX}, and it sees no other keys, so it never reads or changes the working prototype's saved
   state, nor another archived copy's. Storage events from other pages are passed on only for its own keys. */
(function () {
  var P = '${PREFIX}', S = Storage.prototype, get = S.getItem, set = S.setItem, del = S.removeItem, key = S.key, len = Object.getOwnPropertyDescriptor(S, 'length').get;
  function own(st) { var out = []; for (var i = 0, n = len.call(st); i < n; i++) { var k = key.call(st, i); if (k !== null && k.indexOf(P) === 0) out.push(k); } return out; }
  S.getItem = function (k) { return get.call(this, P + k); };
  S.setItem = function (k, v) { return set.call(this, P + k, v); };
  S.removeItem = function (k) { return del.call(this, P + k); };
  S.key = function (i) { var k = own(this)[i]; return k === undefined ? null : k.slice(P.length); };
  S.clear = function () { var st = this; own(st).forEach(function (k) { del.call(st, k); }); };
  Object.defineProperty(S, 'length', { configurable: true, enumerable: true, get: function () { return own(this).length; } });
  var add = window.addEventListener, rem = window.removeEventListener, wrapped = new WeakMap();
  function wrap(fn) {
    if (!wrapped.has(fn)) wrapped.set(fn, function (e) {
      if (e.key === null || e.key.indexOf(P) !== 0) return;
      var ev = new StorageEvent('storage', { key: e.key.slice(P.length), oldValue: e.oldValue, newValue: e.newValue, url: e.url, storageArea: e.storageArea });
      return typeof fn === 'function' ? fn.call(this, ev) : fn.handleEvent(ev);
    });
    return wrapped.get(fn);
  }
  window.addEventListener = function (t, fn, o) { return add.call(this, t, t === 'storage' && fn ? wrap(fn) : fn, o); };
  window.removeEventListener = function (t, fn, o) { return rem.call(this, t, t === 'storage' && fn ? wrap(fn) : fn, o); };
})();</script>
<!-- archive:end -->
`;
const CHARSET = /<meta charset="[^"]*"\s*\/?>\n/i;
function withBlock(f, src) {
  const m = src.match(CHARSET);
  if (!m || src.split(m[0]).length !== 2) fail(`${f}: expected exactly one <meta charset> line to put the archive block after`);
  return src.replace(m[0], m[0] + BLOCK);
}

// 3. The viewer, cut down to the one prototype (archive only: restore-archive.mjs never copies it back). Each tab is one
// line (<a class="sh-tab" ... data-version="<n>">) and each frame one line (<iframe ... id="sh-f<n>">); the other tabs and
// frames are taken out, with a comment line just above a tab. Written for the viewer of 4 Dec 2026 (Phase 1 and Phase 2);
// the 26 Nov to 4 Dec snapshots were taken from older viewers.
function viewerPage(src) {
  const N = PROTO.n;
  const once = (re, b) => { const c = (src.match(new RegExp(re.source, 'g')) || []).length; if (c !== 1) fail(`${VIEWER}: expected one ${re}, found ${c}. The viewer has changed: update scripts/archive-snapshot.mjs.`); src = src.replace(re, b); };
  once(/<title>[^<]*<\/title>/, `<title>${PROTO.name}, archived ${HUMAN} · RWC prototypes</title>`);
  once(/<!-- The prototype viewer \(25 Nov 2026\)/, `<!-- ARCHIVED COPY (${DATE}, from commit ${commit}). Never edit this folder; see ../../index.html and CLAUDE.md.\n     This is the prototype viewer cut down to ${PROTO.name} alone: the other tabs and their frames are taken out, the line\n     under the tab says it is archived, and the panel's View archive and View components links are left out (they would\n     point outside this folder). Archive only: scripts/restore-archive.mjs never copies it back.\n     The prototype viewer (25 Nov 2026)`);
  const lines = src.split('\n'), keep = [], seen = { tab: 0, frame: 0 };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i], tab = /<a class="sh-tab"[^>]*data-version="(\d+)"/.exec(l), frame = /<iframe class="sh-frame" id="sh-f(\d+)"/.exec(l);
    const hit = tab || frame;
    if (hit && Number(hit[1]) === N) seen[tab ? 'tab' : 'frame']++;
    if (!hit || Number(hit[1]) === N) { keep.push(l); continue; }
    if (tab && /^\s*<!--.*-->\s*$/.test(keep[keep.length - 1] || '')) keep.pop();
  }
  if (seen.tab !== 1 || seen.frame !== 1) fail(`${VIEWER}: found ${seen.tab} tab and ${seen.frame} frame for ${PROTO.name} (data-version="${N}"). The viewer has changed: update scripts/archive-snapshot.mjs.`);
  src = keep.join('\n');
  once(/var NOTE = \{[^\n]*\};/, `var NOTE = { ${N}: "Archived ${HUMAN}. A frozen copy." };`);
  once(/var frames = \{[^\n]*\}, NS = \[[^\]]*\];/, `var frames = { ${N}: document.getElementById('sh-f${N}') }, NS = [${N}];`);
  once(/var first = asked\(\), hash = location\.hash;/, `var first = ${N}, hash = location.hash;`);
  // 'links = ...' joined the line on 14 Dec 2026 (View on your phone moved into the same rows); both forms are matched
  once(/var arc = d\.querySelector\('\.pv-arc a, \.v2-arc a'\)(, links = d\.getElementById\('sh-links'\))?;/, "var arc = null$1; // archived copy: no View archive or View components links, which would lead outside this folder");
  // The Last updated badge (14 Dec 2026) reads last-updated.json, which the deploy writes beside the live viewer only: a
  // frozen copy has no deploy time of its own, and its line under the tab already says when it was archived
  once(/if \(window\.fetch\) fetch\('last-updated\.json'/, "if (false) fetch('last-updated.json'");
  return src;
}

// The prototype's Drop goal sends a shared invite link, opened on its own, to the viewer by its address from the site root,
// which would leave the copy. In the copy it goes to the copy's own viewer, by a path from the file's folder, which also
// works if the copy is ever restored (4 Dec 2026)
const INVITE = [
  "    var w = location.pathname.indexOf('/wireframes/');\n",
  "    if (w > -1) { location.replace(location.pathname.slice(0, w) + '/wireframes/prototype-pick-your-team.html?phase=' + ph + '&view=kick'); return; }\n",
];
function ownInvite(f, src) {
  if (!/(^|\/)drop-goal[^/]*\/index\.html$/.test(f) || !src.includes(INVITE[1])) return src;
  if (INVITE.some((l) => src.split(l).length !== 2)) fail(`${f}: the invite redirect has changed: update scripts/archive-snapshot.mjs.`);
  const up = '../'.repeat(f.split('/').length - 1);
  return src.replace(INVITE[0], '').replace(INVITE[1], `    location.replace('${up}prototype-pick-your-team.html?phase=' + ph + '&view=kick'); return;\n`);
}

// 4. Write it
const out = new Map();
for (const f of files) out.set(f, /\.html$/i.test(f) ? Buffer.from(withBlock(f, ownInvite(f, readFileSync(join(WIRE, f), 'utf8')))) : readFileSync(join(WIRE, f)));
out.set(VIEWER, Buffer.from(viewerPage(readFileSync(join(WIRE, VIEWER), 'utf8'))));
const sha256 = {}; for (const [f, b] of [...out].sort(([a], [b]) => (a < b ? -1 : 1))) sha256[f] = createHash('sha256').update(b).digest('hex');
const manifest = {
  date: DATE, version: PROTO.name, folder: which, sourceCommit: commit, storagePrefix: PREFIX, open: `${VIEWER}?phase=${PH}`,
  archiveOnly: [VIEWER, 'archive.json'], restoreStrips: 'the <!-- archive:start --> to <!-- archive:end --> block in each .html file',
  files, sha256,
};
const bytes = [...out.values()].reduce((n, b) => n + b.length, 0);
console.log(`${PROTO.name} at ${commit}: ${files.length} files + the viewer, ${(bytes / 1048576).toFixed(1)} MB, prefix ${PREFIX}`);
if (dry) { console.log(files.join('\n')); process.exit(0); }
for (const [f, b] of out) { const dst = join(SNAP, f); mkdirSync(dirname(dst), { recursive: true }); writeFileSync(dst, b); }
writeFileSync(join(SNAP, 'archive.json'), JSON.stringify(manifest, null, 2) + '\n');

// 5. The list on the archive page
if (!flag('--no-index')) {
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const idx = join(OUTWIRE, 'archive', 'index.html'), html = readFileSync(idx, 'utf8');
  const at = html.indexOf('    <li class="snap">');
  if (at < 0) fail('archive/index.html: no <li class="snap"> to put the new entry before');
  const li = `    <li class="snap">
      <div>
        <p class="snap-name">${PROTO.name}<span class="tag tag--${PROTO.tag[0]}">${PROTO.tag[1]}</span></p>
        <p class="snap-meta">${esc(opt('--note') || `As it stood on ${HUMAN}.`)} Archived ${HUMAN}, from commit ${commit}.</p>
      </div>
      <a class="open" href="${which}/${VIEWER}?phase=${PH}">Open</a>
    </li>
`;
  // Entries sit under a heading for their date, newest first: a new date gets its own heading and list (17 Dec 2026, when
  // the second Phase 2 snapshot landed under the 4 Dec heading)
  const h2 = html.indexOf('  <h2>');
  if (h2 > -1 && !html.startsWith(`  <h2>${HUMAN}</h2>`, h2)) writeFileSync(idx, html.slice(0, h2) + `  <h2>${HUMAN}</h2>\n  <ul class="list">\n${li}  </ul>\n\n` + html.slice(h2));
  else writeFileSync(idx, html.slice(0, at) + li + html.slice(at));
}
console.log(`Written to public/wireframes/archive/${which}. Next: check it opens (the archive page, desktop and phone), then commit and open a PR.`);
