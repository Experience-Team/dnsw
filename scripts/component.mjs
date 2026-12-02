// Shared components: one master each in public/wireframes/masters/<component>/, copied into each prototype's own folder.
// No page loads a master; each prototype loads only its own copies (CLAUDE.md, "Each prototype version keeps to its own files").
//
//   npm run component:copy -- <component> <prototype>   copy a master (and the add-ons that prototype uses) into the prototype
//   npm run component:check                              report how every copy differs from its master; exit 1 if any does
//
// The settings are in public/wireframes/masters/prototypes.json: each prototype's folder and the values that replace the
// masters' tokens (__PICKER__, __FLOW__, __P__ prefix, __G__ global prefix, __H__ heading level). A copy is named
// <prefix><master file name> (v2/v2-where-the-matches.js) and starts with one header line that records the master it came
// from, the date, and two fingerprints: the master's at copy time and the copy's own. The check compares them, so it can say
// whether the master has changed since (copy again) or the copy was changed by hand (move the change into the master).
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const WF = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'wireframes');
const MASTERS = join(WF, 'masters');
const config = () => JSON.parse(readFileSync(join(MASTERS, 'prototypes.json'), 'utf8'));
const fp = (s) => createHash('sha256').update(s).digest('hex').slice(0, 12);
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney' }).format(new Date());

// The tokens, longest first so no token is read as part of another
export function fill(text, p) {
  // A component's own tokens first (settings "tokens": __PLAY__, __STORE__ and the like, for the names a page already gives
  // what the component talks to), then the shared ones
  for (const [k, v] of Object.entries(p.tokens || {})) text = text.replaceAll(`__${k}__`, v);
  return text.replaceAll('__PICKER__', p.picker).replaceAll('__FLOW__', p.flow).replaceAll('__P__', p.prefix)
    .replaceAll('__G__', p.global).replaceAll('__H__', p.heading);
}
function comment(file, s) { return file.endsWith('.html') ? `<!-- ${s} -->` : `/* ${s} */`; }
const HEAD = /^(?:\/\*|<!--) COPY of (\S+) for (.+?) \((\S+)\), made (\S+) by npm run component:copy\. Don't edit: change the master and copy again\. master:([0-9a-f]{12}) copy:([0-9a-f]{12}) (?:\*\/|-->)\n/;

// A prototype's settings for one component: its own, with any the component overrides for it ("settings" in the component, for
// names a prototype already had before the master, such as Experimental's v1FanSpots)
export function settingsFor(name, key, cfg = config()) {
  const c = cfg.components[name];
  return { ...cfg.prototypes[key], ...((c.settings || {})[key] || {}) };
}

// The files a component puts into a prototype: its own, then the add-ons that prototype uses
export function filesFor(name, key, cfg = config()) {
  const c = cfg.components[name];
  if (!c) throw new Error(`No component called ${name} in masters/prototypes.json`);
  const addons = (c.in[key] || []).flatMap((a) => c.addons[a] || []);
  return [...c.files, ...addons];
}
// A copy is named <prefix><file> (or <filePrefix><file> where a prototype's files and classes have different prefixes, as Phase 2's
// v1-social.js with its tp-soc classes), unless the component keeps its files' names ("keepNames": true for all of them, or a list:
// data files the pages already load by name, such as concepts-fixtures.js)
// A component that is a folder ("folder": true, such as Drop goal, which runs in its own frame) is copied whole, under its own
// file names, into the folder each prototype names in its settings ("dest")
export function copyPath(file, p, c = {}) {
  if (c.folder) return join(WF, p.dir, p.dest, file);
  const keep = c.keepNames === true || (Array.isArray(c.keepNames) && c.keepNames.includes(file));
  return join(WF, p.dir, (keep ? '' : p.filePrefix ?? p.prefix) + file);
}

export function copy(name, key) {
  const cfg = config();
  if (!cfg.prototypes[key]) throw new Error(`No prototype called ${key}: use ${Object.keys(cfg.prototypes).join(', ')}`);
  if (!cfg.components[name]) throw new Error(`No component called ${name} in masters/prototypes.json`);
  if (!(key in cfg.components[name].in)) throw new Error(`${name} is not set up for ${key} in masters/prototypes.json ("in")`);
  const p = settingsFor(name, key, cfg), out = [];
  for (const f of filesFor(name, key, cfg)) {
    const master = readFileSync(join(MASTERS, name, f), 'utf8'), body = fill(master, p);
    const head = comment(f, `COPY of masters/${name}/${f} for ${p.name} (${p.prefix}), made ${today()} by npm run component:copy. Don't edit: change the master and copy again. master:${fp(master)} copy:${fp(body)}`) + '\n';
    writeFileSync(copyPath(f, p, cfg.components[name]), head + body);
    out.push(relative(WF, copyPath(f, p, cfg.components[name])));
  }
  return out;
}

// One line per copy: same, master changed since, edited by hand, or missing; and any page that loads a master
export function check() {
  const cfg = config(), rows = [];
  for (const [name, c] of Object.entries(cfg.components)) {
    for (const key of Object.keys(c.in)) {
      const p = settingsFor(name, key, cfg);
      for (const f of filesFor(name, key, cfg)) {
        const at = copyPath(f, p, c), where = relative(WF, at);
        if (!existsSync(at)) { rows.push({ name, key, file: where, state: 'missing', ok: false }); continue; }
        const text = readFileSync(at, 'utf8'), m = HEAD.exec(text);
        if (!m) { rows.push({ name, key, file: where, state: 'no copy header', ok: false }); continue; }
        const body = text.slice(m[0].length), master = readFileSync(join(MASTERS, name, f), 'utf8');
        const edited = fp(body) !== m[6], moved = fp(master) !== m[5];
        const notes = [];
        if (moved) notes.push(`master changed since ${m[4]}: copy again`);
        if (edited) notes.push('edited by hand: move the change into the master, then copy again');
        // What differs from a fresh copy, line by line (only the first few)
        let lines = [];
        if (edited || moved) {
          const want = fill(master, p).split('\n'), have = body.split('\n');
          for (let i = 0; i < Math.max(want.length, have.length) && lines.length < 5; i++) if (want[i] !== have[i]) lines.push(`line ${i + 2}`);
        }
        rows.push({ name, key, file: where, state: notes.length ? notes.join('; ') : 'same as the master', ok: !notes.length, lines });
      }
    }
  }
  // No page may load a master
  const pages = [];
  (function walk(d) {
    for (const e of readdirSync(d)) {
      const at = join(d, e);
      if (e === 'masters' || e === 'archive' || e === 'node_modules') continue;
      if (statSync(at).isDirectory()) walk(at); else if (/\.(html|js|css)$/.test(e)) pages.push(at);
    }
  })(WF);
  const loads = pages.filter((f) => /(src|href)=["'][^"']*masters\//.test(readFileSync(f, 'utf8'))).map((f) => relative(WF, f));
  return { rows, loads, ok: rows.every((r) => r.ok) && !loads.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, a, b] = process.argv.slice(2);
  try {
    if (cmd === 'copy') {
      if (!a || !b) throw new Error('Usage: npm run component:copy -- <component> <prototype>');
      const done = copy(a, b);
      console.log(`Copied ${a} into ${b}:\n  ${done.join('\n  ')}`);
      const p = config().prototypes[b];
      console.log(`\nThe page (${p.page}) loads each copy itself, from its own folder. Add-ons load before the component's script.`);
    } else if (cmd === 'check') {
      const r = check();
      for (const x of r.rows) console.log(`${x.ok ? 'ok  ' : 'DIFF'}  ${x.name} in ${x.key}: ${x.file}: ${x.state}${x.lines && x.lines.length ? ` (${x.lines.join(', ')})` : ''}`);
      for (const f of r.loads) console.log(`DIFF  ${f} loads a file from masters/: pages load only their own copies`);
      console.log(r.ok ? '\nEvery copy matches its master.' : '\nSome copies differ from their masters.');
      process.exitCode = r.ok ? 0 : 1;
    } else throw new Error('Usage: npm run component:copy -- <component> <prototype>, or npm run component:check');
  } catch (e) { console.error(e.message); process.exitCode = 1; }
}
