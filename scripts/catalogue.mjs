// Generate synchronous prototype data, retaining each phase's filenames and script order.
import { readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import assert from 'node:assert/strict';
import { copy, check } from './component.mjs';

const write = process.argv[2] === '--write';
const load = file => JSON.parse(readFileSync(file, 'utf8'));
const entries = load('catalogue/entries.json');
const collections = load('catalogue/collections.json');
const root = 'public/wireframes/';
const config = load(root + 'masters/prototypes.json');
for (const [key, entry] of Object.entries(entries)) {
  assert(entry.name && entry.type, key);
  for (const target of Object.keys(entry.links)) assert(entries[target]?.links[key], key + ' → ' + target);
  if (entry.reuse) assert(entries[entry.reuse] && !entries[entry.reuse].reuse, key);
  if (entry.contract) assert.equal(load(root + 'data/' + entry.contract + '.live.json').id, entry.contract);
  for (const field of Object.values(entry.pinUses || {})) assert(entry.fields[field], key + ' missing pin');
}

function resolve(value, path = []) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(x => resolve(x, path));
  if (value.$name) return entries[value.$name].name;
  if (value.$entry) {
    const id = value.$entry + '.' + value.field;
    assert(!path.includes(id), 'Circular catalogue reference ' + id);
    const field = entries[value.$entry]?.fields[value.field];
    assert(field !== undefined, 'Missing catalogue field ' + id);
    return resolve(field, [...path, id]);
  }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, resolve(v, path)]));
}
const blocks = resolve(collections);
for (const phase of ['v2', 'experimental']) {
  blocks['geo' + phase] = { bounds: blocks['bounds' + phase], ...blocks.geo };
}
// IDs may overlap across collections. Within a collection they identify a single saved item.
for (const list of [...Object.values(blocks), blocks.board.events, blocks.poi.pois]) {
  if (!Array.isArray(list)) continue;
  const ids = list.map(item => item.id || item.slug).filter(Boolean);
  assert.equal(new Set(ids).size, ids.length, 'Duplicate ID within a collection');
}
assert.deepEqual(collections.watch.map(x => x.$entry), collections.geo.watch.map(x => x.$entry),
  'Watch venues and pins must remain in the same order for saved plans');
const ideaIds = new Set(blocks.ideas.map(x => x.id));
for (const id of [...blocks.board.mustSee, ...Object.values(blocks.board.mood).flat(), ...Object.keys(blocks.prices)]) {
  assert(ideaIds.has(id), 'Unknown planner idea ' + id);
}
for (const [name] of blocks.places) {
  assert(blocks.geo.places[name] || (name === 'Moore Park' && blocks.geo.venues['Sydney Football Stadium']),
    'Missing stay coordinates for ' + name);
}
for (const [i, [name]] of blocks.watch.entries()) {
  assert(blocks.fan.some(x => x.name === name) && blocks.geo.watch[i], 'Missing fan spot or watch pin ' + name);
}
const masters = ['articles', 'destinations', 'drop-goal', 'fan-spots', 'fixtures', 'go-beyond', 'maps-links'];
const files = [
  ...masters.flatMap(m => config.components[m].files.filter(f => f.endsWith('.js')).map(f => 'masters/' + m + '/' + f)),
  'v2/concepts-geo.js',
  ...['concepts-geo','v1-board-sample','v1-ideas-sample','v1-third-half','v1-narrative'].map(f => 'experimental/v1/' + f + '.js')
];
const seen = new Set();
const changed = new Map();
for (const file of files) {
  const original = readFileSync(root + file, 'utf8');
  const next = original.replace(/(\/\* catalogue:(\w+) \*\/)[\s\S]*?(\/\* end catalogue \*\/)/g, (_, start, key, end) => {
    assert(Object.hasOwn(blocks, key), 'Unknown block ' + key);
    seen.add(key);
    const value = blocks[key];
    const literal = Array.isArray(value) ? '[\n' + value.map(x => '  ' + JSON.stringify(x)).join(',\n') + '\n]' : JSON.stringify(value);
    return start + literal + end;
  });
  if (next !== original) {
    new Script(next, { filename: file });
    changed.set(file, next);
  }
}
for (const key of Object.keys(blocks)) {
  if (!['geo','boundsv2','boundsexperimental'].includes(key)) assert(seen.has(key), 'Missing block ' + key);
}
if (write) {
  for (const [file, next] of changed) writeFileSync(root + file, next);
  for (const m of masters) {
    if ([...changed.keys()].some(f => f.startsWith('masters/' + m + '/'))) {
      for (const phase of Object.keys(config.components[m].in)) copy(m, phase);
    }
  }
} else assert(!changed.size, 'Run npm run catalogue:build for ' + [...changed.keys()].join(', '));
assert(check().ok, 'Run npm run component:check to inspect stale copies');
console.log(Object.keys(entries).length + ' entries checked across ' + seen.size + ' data blocks.');
