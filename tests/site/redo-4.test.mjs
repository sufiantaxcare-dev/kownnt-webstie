// Group 4 rebuild (docs/PAGES_REDESIGN_PLAN_V2.md §5): support, resources, privacy, terms, blog, article, switch.
// Run: npm run build, then node --test tests/site/redo-4.test.mjs
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';


let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 15200 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/site-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
  ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 4000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const go = async (url, w = W, h = H, mobile = false) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile }); await send('Page.navigate', { url }); await sleep(2200); };


const ROOT = PAGE.replace(/\/$/, '');
const scrollTo = (y) => ev(`window.scrollTo(0, ${y})`);
const typeIn = (sel, text) => ev(`(()=>{const i=document.querySelector('${sel}');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,${JSON.stringify(text)});i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
/** A draft page is built but marked noindex: links to it must only show when drafts are shown. */
const isDraft = async (p) => /<meta name="robots" content="noindex/.test(await (await fetch(ROOT + p)).text());

// ---------- support ----------
test('Support: six topic tiles with icons, each jumping to a real answer', { skip }, async () => {
  await go(ROOT + '/support');
  const tiles = await ev(`[...document.querySelectorAll('.r4-topics a')].map(a=>({h:a.getAttribute('href'),ico:!!a.querySelector('svg'),t:a.textContent.trim()}))`);
  assert.equal(tiles.length, 6, 'six tiles');
  for (const t of tiles) {
    assert.ok(t.ico, `${t.t} has an icon`);
    assert.match(t.h, /^#[a-z-]+$/);
    assert.ok(await ev(`!!document.querySelector('.prose > section${t.h}')`), `${t.h} is an answer`);
  }
});

test('Support: a tile clears a search that hides its answer, then shows it', { skip }, async () => {
  await typeIn('#helpSearch', 'receipt');
  assert.ok(await wait(`document.getElementById('password').hidden===true`), 'password answer hidden by the search');
  await ev(`document.querySelector('.r4-topics a[href="#password"]').click()`);
  assert.ok(await wait(`document.getElementById('password').hidden===false && document.querySelector('#helpSearch').value===''`), 'search cleared, answer back');
  assert.ok(await wait(`(()=>{const r=document.getElementById('password').getBoundingClientRect();return r.top>=-10&&r.top<innerHeight/2})()`, 5000), 'scrolled to the answer');
});

test('Support: the team photo beside the email, and no sales close', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('[data-block="people-split"] img[src="/img/team.webp"]')`), 'team photo');
  assert.ok(await ev(`!!document.querySelector('[data-block="people-split"] a[href^="mailto:"]')`), 'email beside it');
  assert.equal(await ev(`document.querySelectorAll('.pg-close').length`), 0, 'no sales close');
});

// ---------- resources ----------
test('Resources: two large tool cards; the VAT one shows a live next deadline that follows your quarter', { skip }, async () => {
  await go(ROOT + '/resources');
  assert.equal(await ev(`document.querySelectorAll('.r4-tool').length`), 2, 'two tool cards');
  const vat = `document.querySelector('.r4-tool[data-tool="vat"]')`;
  assert.ok(await ev(`!!${vat}.querySelector('a[href="#vat-deadlines"]')`), 'opens the checker below');
  const d1 = await wait(`(${vat}.querySelector('.r4-vat-date')?.textContent||'').match(/^\\d{1,2} [A-Z][a-z]+ \\d{4}$/)?.[0]`);
  assert.ok(d1, 'a real date');
  const btns = await ev(`${vat}.querySelectorAll('.r4-vat-pick button').length`);
  assert.equal(btns, 3, 'three quarter patterns');
  await ev(`${vat}.querySelectorAll('.r4-vat-pick button')[1].click()`);
  assert.ok(await wait(`${vat}.querySelectorAll('.r4-vat-pick button')[1].getAttribute('aria-pressed')==='true'`));
  const d2 = await wait(`(()=>{const t=${vat}.querySelector('.r4-vat-date').textContent;return t!==${JSON.stringify(d1)}&&t})()`);
  assert.ok(d2, `date changes with the quarter (${d1} -> ${d2})`);
});

test('Resources: the MTD card shows the three stages and links to the checker only once it is published', { skip }, async () => {
  const mtd = `document.querySelector('.r4-tool[data-tool="mtd"]')`;
  const txt = await ev(`${mtd}.textContent`);
  for (const s of ['£50,000', '£30,000', '£20,000']) assert.ok(txt.includes(s), s);
  const linked = await ev(`!!${mtd}.querySelector('a[href="/tools/mtd-checker"]')`);
  assert.equal(linked, !(await isDraft('/tools/mtd-checker')), 'linked only when live');
  if (!linked) assert.match(txt, /Coming soon/);
});

test('Resources: guides grid only lists real articles, help links stay, and a close', { skip }, async () => {
  const guides = await ev(`[...document.querySelectorAll('.r4-guides a')].map(a=>a.getAttribute('href'))`);
  for (const g of guides) assert.match(g, /^\/blog\/[a-z-]+$/);
  assert.ok(await ev(`document.querySelectorAll('.rs-links a').length`) >= 4, 'help links');
  assert.equal(await ev(`document.querySelectorAll('.pg-close').length`), 1, 'close');
});

// ---------- privacy and terms ----------
const GLANCE = {
  '/privacy': [
    'We use your data to run your accounts, and for nothing else.',
    'We never sell your data or use it for advertising.',
    'Email access is only for sending your documents and tracking replies to them.',
    'You can ask for a copy of your data, or for it to be deleted, at any time.',
  ],
  '/terms': [
    'kownt.ai is accounting software. Its answers are not personal advice.',
    'You approve everything that is sent to HMRC.',
    'Your records belong to you, and you can export them at any time.',
    'You can cancel whenever you like.',
  ],
};
for (const [p, lines] of Object.entries(GLANCE)) {
  test(`${p}: "At a glance" cards above the text, word for word from "In short", not repeated`, { skip }, async () => {
    await go(ROOT + p);
    const cards = await ev(`[...document.querySelectorAll('.lg-glance li')].map(li=>({t:li.textContent.trim(),ico:!!li.querySelector('svg')}))`);
    assert.deepEqual(cards.map((c) => c.t), lines);
    assert.ok(cards.every((c) => c.ico), 'each card has an icon');
    assert.ok(await ev(`document.querySelector('.lg-glance').compareDocumentPosition(document.querySelector('.prose'))===Node.DOCUMENT_POSITION_FOLLOWING`), 'above the text');
    assert.equal(await ev(`document.body.innerText.split(${JSON.stringify(lines[0])}).length-1`), 1, 'said once');
  });
}

// ---------- blog and article ----------
test('Blog: photo in the hero; featured card when there is an article, otherwise a clear empty state', { skip }, async () => {
  await go(ROOT + '/blog');
  assert.ok(await ev(`!!document.querySelector('.pg-hero .pg-hero-art img')`), 'hero photo');
  const n = await ev(`document.querySelectorAll('.ct-posts a, .r4-feature').length`);
  if (n === 0) {
    assert.match(await ev(`document.querySelector('.ct-posts-empty').textContent`), /No guides yet\./);
    assert.ok(await ev(`!!document.querySelector('.ct-posts-empty a[href^="mailto:"]')`), 'get them by email');
    assert.equal(await ev(`document.querySelectorAll('.ct-topics').length`), 0, 'no empty topic chips');
  } else {
    assert.ok(await ev(`!!document.querySelector('.r4-feature img')`), 'featured with photo');
  }
});

test('Article: cover photo, and a "Try the tool" card only for tools that are published', { skip }, async () => {
  await go(ROOT + '/blog/self-assessment-deadline');
  assert.ok(await ev(`!!document.querySelector('.ct-cover img[src$=".webp"]')`), 'cover photo');
  const cards = await ev(`[...document.querySelectorAll('.r4-try a')].map(a=>a.getAttribute('href'))`);
  const live = !(await isDraft('/tools/mtd-checker'));
  assert.deepEqual(cards, live ? ['/tools/mtd-checker'] : []);
  if (live) assert.ok(await ev(`!!document.querySelector('.ct-prose .r4-try')`), 'inside the text');
});

// ---------- switch ----------
test('Switch: true facts under the hero, a person offering help, steps and checklist kept', { skip }, async () => {
  await go(ROOT + '/switch');
  assert.ok(await ev(`document.querySelector('.pg-hero').nextElementSibling?.dataset.block==='proof-strip'`), 'proof strip right after the hero');
  assert.ok(await ev(`document.querySelectorAll('[data-block="proof-strip"] li').length`) >= 3);
  assert.ok(await ev(`!!document.querySelector('[data-block="people-split"] img[src="/images/pages/switch-help.webp"]')`), 'help photo');
  assert.ok(await ev(`!!document.querySelector('[data-block="people-split"] a[href*="Help%20switching"]')`), 'ask for help');
  assert.ok(await ev(`!!document.querySelector('.ct-timeline') && !!document.querySelector('.ct-check')`), 'steps and checklist');
  assert.equal(await ev(`document.querySelectorAll('.ct-moves > .pg-card').length`), 2);
});

test('Group 4 pages fit a phone', { skip }, async () => {
  for (const p of ['/support', '/resources', '/privacy', '/terms', '/blog', '/blog/self-assessment-deadline', '/switch']) {
    await go(ROOT + p, 390, 844, true);
    assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true, p);
  }
});
