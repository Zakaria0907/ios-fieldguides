const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');

// Compile classic scripts, never run them. Evidence links may leave the site;
// everything needed to display a page must work from a local file.
function script(code, filename) {
  new Script(code, { filename });
  assert(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|import)\s*\(/.test(code), `${filename}: network or dynamic import`);
}
function local(file, url) {
  if (url.startsWith('#')) return;
  const name = decodeURIComponent(url.split(/[?#]/)[0]);
  const target = path.join(path.dirname(file), name);
  assert(name && !/^(?:\/|\w[\w+.-]*:)|\\/.test(name) && target.startsWith('docs/') && fs.statSync(target).isFile(), `${file}: expected a relative file: ${url}`);
}
function html(file, body) {
  assert(!/<base\b|<script\b[^>]*\btype\s*=\s*['"]?module/i.test(body), `${file}: use relative paths and classic scripts`);
  for (const [, tag, attrs] of body.matchAll(/<([a-z][\w-]*)\b([^>]*)>/gi)) {
    for (const [, key, quoted, bare] of attrs.matchAll(/\s(src|href|poster|srcset)\s*=\s*(?:["']([^"']*)["']|([^\s>]+))/gi)) {
      const url = (quoted ?? bare).trim();
      if (/^a$/i.test(tag) && /^href$/i.test(key) && url.startsWith('https://')) continue;
      if (/^srcset$/i.test(key)) url.split(',').forEach(item => local(file, item.trim().split(/\s/)[0]));
      else local(file, url);
    }
  }
  for (const [, code] of body.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)) script(code, file);
}
for (const name of ['.nojekyll', 'index.html', 'reader/index.html', 'cycle/index.html']) {
  assert(fs.statSync(`docs/${name}`).isFile(), name);
}
assert(fs.statSync('docs/shared').isDirectory());
for (const name of fs.readdirSync('docs', { recursive: true })) {
  const file = `docs/${name}`;
  assert(!fs.lstatSync(file).isSymbolicLink(), `${file}: symlink`);
  if (!/\.(html|css|js|svg|md)$/i.test(name)) continue;
  const body = fs.readFileSync(file, 'utf8');
  assert(!/[ \t]+$/m.test(body), `${file}: trailing whitespace`);
  if (/\.js$/i.test(name)) {
    if (!/^(reader|cycle)\/data\.js$/.test(name)) script(body, file);
    continue;
  }
  if (/\.(html|svg)$/i.test(name)) html(file, body);
  const styles = body.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  for (const [, url] of styles.matchAll(/(?:\burl\(\s*|@import\s+(?!url\())['"]?([^'"\s)]+)/gi)) local(file, url);
}
console.log('PASS: Pages structure, local links and assets, classic script syntax');

const text = s => typeof s === 'string' && s.trim() && !/<\/?[a-z][^>]*>/i.test(s);
const amount = n => Number.isFinite(n) && n >= 0;
const percent = n => amount(n) && n <= 100;
const https = s => text(s) && s.startsWith('https://') && URL.canParse(s) && !new URL(s).username && !new URL(s).password;
const fields = (names, extra) => ({ ...Object.fromEntries(names.split(' ').map(k => [k, text])), ...extra });

// A predicate checks one value; [rule] means a nonempty list; objects require exact keys.
function check(value, rule, at) {
  if (typeof rule === 'function') return assert(rule(value), `Invalid ${at}`);
  if (Array.isArray(rule)) {
    assert(Array.isArray(value) && value.length, `Expected nonempty ${at}`);
    return value.forEach((item, i) => check(item, rule[0], `${at}[${i}]`));
  }
  assert(value && typeof value === 'object' && !Array.isArray(value), `Expected object at ${at}`);
  assert.deepEqual(Object.keys(value).sort(), Object.keys(rule).sort(), `Keys at ${at}`);
  for (const [key, test] of Object.entries(rule)) check(value[key], test, `${at}.${key}`);
}
for (const [slug, reference] of [['reader', 'Tachimanga'], ['cycle', 'Flo']]) {
  const file = `docs/${slug}/data.js`;
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^\s*window\.FIELDGUIDE\s*=\s*({[\s\S]*})\s*;\s*$/);
  assert(match, `${file}: expected window.FIELDGUIDE = {...};`);
  const guide = JSON.parse(match[1]);
  const sources = new Set(), features = new Set();
  const id = set => s => text(s) && !set.has(s) && set.add(s);
  const refs = a => Array.isArray(a) && a.every(s => sources.has(s));
  check(guide, fields('title thesis verdict', {
    slug: s => s === slug, reference: s => s === reference,
    asOf: s => text(s) && /^\d{4}-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().startsWith(s),
    sources: [fields('name note', { id: id(sources), url: https })],
    features: [fields('group name path why', {
      id: id(features), evidence: s => ['documented', 'inferred', 'uncertain'].includes(s),
      tier: s => ['core', 'later', 'exclude'].includes(s), refs
    })],
    journeys: [fields('name trigger failure', { steps: [text], features: [s => features.has(s)], refs })],
    pareto: fields('hypothesis test metric'),
    business: [fields('title body', { kind: s => ['observed', 'inferred', 'proposal'].includes(s), refs })],
    architecture: [fields('from via to why', { phase: s => ['launch', 'scale'].includes(s), refs })],
    scale: [fields('plan drivers trigger', { mau: amount, fixed: amount, variable: amount, refs })],
    economics: fields('assumptions', { price: amount, conversion: percent, fee: percent, refs }),
    risks: [fields('area risk mitigation', { severity: s => ['blocker', 'high', 'watch'].includes(s), refs })],
    roadmap: [fields('stage effort work exit')],
    deepDives: [fields('title summary', { points: [text], refs })]
  }), slug);
  assert.deepEqual(guide.scale.map(row => row.mau), [1000, 10000, 100000], `${slug}: MAU tiers`);
  for (const row of [...guide.features, ...guide.business]) {
    if (row.evidence === 'documented' || row.kind === 'observed') assert(row.refs.length, `${slug}: missing evidence for ${row.id ?? row.title}`);
  }
  console.log(`PASS: ${slug} data (${sources.size} sources, ${features.size} features, ${guide.journeys.length} journeys)`);
}
