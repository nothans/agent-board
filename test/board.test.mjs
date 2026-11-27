// Checks skills/board/board.html against an in-memory stand-in for the artifact's db capability.
// cd test && npm ci && npx playwright install chromium && node board.test.mjs
// Exits 1 if any check fails.
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const page = readFileSync(root + 'skills/board/board.html', 'utf8');
const items = JSON.parse(readFileSync(root + 'skills/board/examples/items.json', 'utf8'));
const config = JSON.parse(readFileSync(root + 'skills/board/examples/config.json', 'utf8'));
// The publish step wraps the page in a skeleton like this one.
const html = `<!doctype html><html><head><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light}body{margin:0}[hidden]{display:none!important}</style></head><body>${page}</body></html>`;

// window.claude.use('db') and use('user'), backed by a plain object.
const stub = ({ items, config }) => {
  const store = { items: {}, answers: {}, config: {} };
  for (const w of items) store.items[w.doc_id] = w.data;
  if (config) store.config.board = config;
  const subs = { items: [], answers: [] }, docSubs = {};
  const snap = (changes) => ({ docChanges: () => changes, metadata: { fromCache: false, hasPendingWrites: false } });
  const mk = (c, id) => ({ id, exists: id in store[c], data: () => store[c][id] });
  window.__writes = [];
  const docRef = (c, id) => ({
    set: async (d) => {
      store[c][id] = d; window.__writes.push([c, id, d]);
      for (const s of subs[c] || []) s(snap([{ type: 'added', doc: mk(c, id) }]));
      for (const s of docSubs[c + '/' + id] || []) s(mk(c, id));
    },
    onSnapshot: (next) => { (docSubs[c + '/' + id] ||= []).push(next); setTimeout(() => next(mk(c, id)), 20); return () => {}; },
  });
  const db = {
    collection: (c) => ({
      onSnapshot: (next) => { subs[c].push(next); setTimeout(() => next(snap(Object.keys(store[c]).map((id) => ({ type: 'added', doc: mk(c, id) })))), 40); return () => {}; },
      doc: (id) => docRef(c, id),
    }),
    doc: (p) => { const [c, id] = p.split('/'); return docRef(c, id); },
  };
  window.claude = { use: async (n) => (n === 'db' ? db : n === 'user' ? { can: async () => true } : null) };
};

let failures = 0;
const check = (name, ok, got) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : `  (got ${JSON.stringify(got)})`}`); if (!ok) failures++; };

async function open(browser, data, width = 1000, scheme = 'light') {
  const p = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme });
  p.setDefaultTimeout(3000);
  p.errors = []; p.on('pageerror', (e) => p.errors.push(e.message));
  await p.addInitScript(stub, data);
  await p.route('http://board.test/', (r) => r.fulfill({ contentType: 'text/html', body: html }));
  await p.goto('http://board.test/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(300);
  return p;
}
const writes = (p) => p.evaluate(() => window.__writes.map(([c, id, d]) => ({ c, id, d })));

const browser = await chromium.launch();
const run = async (name, fn) => { try { await fn(); } catch (e) { check(name + ' ran to the end', false, e.message.split('\n')[0]); } };

// 1. A board with settings and the example items.
await run('case 1', async () => {
  const p = await open(browser, { items, config });
  check('title comes from config/board', (await p.textContent('#board-title')) === config.title, await p.textContent('#board-title'));
  const tabs = await p.$$eval('.tab', (ts) => ts.map((t) => t.textContent.replace(/\s+/g, ' ').trim()));
  check('tabs count the person\'s calls, Claude\'s queue, done', tabs.join('|') === 'Your calls3|Claude\'s queue2|Done0', tabs);
  check('intake shows the configured categories', (await p.$$eval('#add-cats button', (b) => b.length)) === config.categories.length);

  const card = p.locator('article', { hasText: 'Pick the home page description' });
  await card.locator('button', { hasText: /^B$/ }).click(); await p.waitForTimeout(100);
  let w = (await writes(p)).filter((x) => x.c === 'answers');
  check('a choice saves to answers/<id>', w.at(-1)?.id === 'home-description' && w.at(-1)?.d.choice === 'B', w.at(-1));
  check('the card says it is waiting for Claude', (await card.locator('.pill').textContent()) === 'Answered, waiting for Claude', await card.locator('.pill').textContent());
  await card.locator('button', { hasText: /^B$/ }).click(); await p.waitForTimeout(100);
  w = (await writes(p)).filter((x) => x.c === 'answers');
  check('clicking the choice again clears it', w.at(-1)?.d.choice === null, w.at(-1));
  await card.locator('textarea').fill('B, but shorter'); await p.waitForTimeout(1300);
  w = (await writes(p)).filter((x) => x.c === 'answers');
  check('a note saves after a pause', w.at(-1)?.d.note === 'B, but shorter', w.at(-1));

  check('intake needs a kind when categories exist', await (async () => { await p.fill('#add-title', 'Try the new camera'); return p.isDisabled('#add-btn'); })());
  await p.click('#add-cats >> text=Project');
  check('intake is ready with a kind and a title', !(await p.isDisabled('#add-btn')));
  await p.click('#add-btn'); await p.waitForTimeout(150);
  w = (await writes(p)).filter((x) => x.c === 'items');
  check('the intake adds an item to Claude\'s queue', w.at(-1)?.d.owner === 'claude' && w.at(-1)?.d.section === 'New: Project' && w.at(-1)?.d.category === 'project', w.at(-1)?.d);
  check('no page errors', p.errors.length === 0, p.errors);
  await p.close();
});

// 2. A board with no settings at all.
await run('case 2', async () => {
  const p = await open(browser, { items: items.slice(0, 2), config: null });
  check('a board without config still has a title', (await p.textContent('#board-title')) === 'Open items');
  check('no category buttons without config', await p.$eval('#add-cats', (e) => e.hidden));
  await p.fill('#add-title', 'Look at this');
  check('the intake needs only a title without categories', !(await p.isDisabled('#add-btn')));
  check('no page errors', p.errors.length === 0, p.errors);
  await p.close();
});

// 3. Any owner that isn't "claude" counts as the person (boards made before "person" existed).
await run('case 3', async () => {
  const legacy = items.map((w) => ({ ...w, data: { ...w.data, owner: w.data.owner === 'claude' ? 'claude' : 'hans' } }));
  const p = await open(browser, { items: legacy, config });
  const tabs = await p.$$eval('.tab', (ts) => ts.map((t) => t.textContent.replace(/\s+/g, ' ').trim()));
  check('a named owner lands under Your calls', tabs[0] === 'Your calls3', tabs);
  await p.close();
});

// 4. Phone width, dark mode: no sideways scroll.
await run('case 4', async () => {
  const p = await open(browser, { items, config }, 400, 'dark');
  check('no horizontal scroll at 400 px', !(await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
  check('no page errors', p.errors.length === 0, p.errors);
  await p.close();
});

await browser.close();
console.log(failures ? `${failures} failed` : 'all passed');
process.exit(failures ? 1 : 0);
