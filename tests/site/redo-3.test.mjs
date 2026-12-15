// Step 2 rebuild (docs/PAGES_REDESIGN_PLAN_V2.md §5), group 3: sole traders, vs Xero, about, MTD checker built from the blocks.
// Run: npm run build, then node --test tests/site/redo-3.test.mjs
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
const hidden = (sel) => `[...document.querySelectorAll('${sel}')].filter(e=>e.offsetParent!==null)`;

const has = (sel) => ev(`!!document.querySelector(${JSON.stringify(sel)})`);
const count = (sel) => ev(`document.querySelectorAll(${JSON.stringify(sel)}).length`);
const top = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});return e?e.getBoundingClientRect().top+scrollY:-1})()`);
const faqLd = () => ev(`[...document.querySelectorAll('script[type="application/ld+json"]')].filter(s=>s.textContent.includes('FAQPage')).length`);
const screens = () => ev(`document.documentElement.scrollHeight/innerHeight`);
/** Each selector exists and they come down the page in this order. */
async function inOrder(sels) {
  const tops = [];
  for (const s of sels) { const t = await top(s); assert.ok(t >= 0, `missing ${s}`); tops.push(t); }
  for (let i = 1; i < tops.length; i++) assert.ok(tops[i] > tops[i - 1], `${sels[i]} comes after ${sels[i - 1]}`);
}

// ---------- Sole traders ----------
test('Sole traders: a stage hero with laptop, phone, two chips and the receipt and calendar drawings', { skip }, async () => {
  await go(ROOT + '/sole-traders');
  assert.ok(await has('[data-block="stage-hero"] h1'), 'the heading is in the stage hero');
  assert.ok(await has('[data-block="stage-hero"] .bk-laptop img') && await has('[data-block="stage-hero"] .iphone img'), 'laptop and phone screens');
  assert.equal(await count('[data-block="stage-hero"] .bk-chip'), 2);
  assert.ok(await has('[data-block="stage-hero"] .deco .m-receipt') && await has('[data-block="stage-hero"] .deco .m-calendar'), 'motifs');
});

test('Sole traders: the bands come in the blueprint order, one navy band, one FAQ', { skip }, async () => {
  await inOrder(['[data-block="stage-hero"]', '[data-block="proof-strip"]', '#fixes [data-block="people-split"]', '#week', '.tp-dates', '[data-block="navy-band"]', '.bk-plans[data-variant="short"]', '.bk-faq', '.pg-close']);
  assert.equal(await count('[data-block="navy-band"]'), 1);
  assert.equal(await count('[data-block="proof-strip"] li'), 4);
  assert.equal(await faqLd(), 1, 'one FAQPage');
  const s = await screens();
  assert.ok(s >= 9 && s <= 18, `9 to 12 screens of content, plus the pinned story and band (${s.toFixed(1)})`);
});

test('Sole traders: the worries sit beside the sole-trader photo', { skip }, async () => {
  assert.ok(await has('#fixes [data-block="people-split"] img[src*="sole-trader"]'), 'photo');
  assert.equal(await count('#fixes .tp-fixes > li'), 4);
});

test('Sole traders: "Your week" story runs Monday, Wednesday, Friday', { skip }, async () => {
  const titles = await ev(`[...document.querySelectorAll('#week .bk-mobile figcaption h3')].map(e=>e.textContent)`);
  assert.equal(titles.length, 3);
  assert.match(titles[0], /^Monday/); assert.match(titles[1], /^Wednesday/); assert.match(titles[2], /^Friday/);
  assert.match(await ev(`document.querySelector('#week').textContent`), /Demo books/, 'sample data labelled');
});

test('Sole traders: the navy band shows the phone app and links to /app', { skip }, async () => {
  assert.ok(await ev(`document.querySelectorAll('[data-block="navy-band"] img').length >= 4`), 'four phone screens');
  assert.ok(await has('[data-block="navy-band"] a[href="/app"]'), 'link to the app page');
});

// ---------- vs Xero ----------
test('vs Xero: a split "kownt.ai | Xero" picture in the hero', { skip }, async () => {
  await go(ROOT + '/compare/xero');
  const t = await ev(`document.querySelector('.pg-hero .r3-vs')?.textContent || ''`);
  assert.match(t, /kownt\.ai/); assert.match(t, /Xero/);
  assert.ok(await has('.pg-hero .deco .pm-columns'), 'columns motif kept');
});

test('vs Xero: honest "Choose kownt.ai if… / Choose Xero if…" cards from the page’s own wording', { skip }, async () => {
  assert.deepEqual(await ev(`[...document.querySelectorAll('#choose .r3-choose-card h3')].map(e=>e.textContent.trim())`), ['Choose kownt.ai if…', 'Choose Xero if…']);
  const xero = await ev(`document.querySelectorAll('#choose .r3-choose-card')[1].textContent`);
  for (const w of ['Connected apps', 'Making Tax Digital for Income Tax', 'Bigger businesses']) assert.ok(xero.includes(w), `Xero card says "${w}"`);
  assert.equal(await ev(`document.querySelectorAll('aside.draft').length`), 0, 'no draft banner on the page');
});

test('vs Xero: table, then switching with a photo and the guide link, FAQ, sources, close', { skip }, async () => {
  await inOrder(['#choose', '.tp-compare', '#switch [data-block="people-split"]', '.bk-faq', '.tp-sources']);
  assert.ok(await has('#switch a[href="/switch"]'));
  assert.ok(await has('#tpDiffs'), 'differences toggle kept');
  assert.equal(await faqLd(), 1, 'one FAQPage');
});

// ---------- About ----------
test('About: team photo hero that opens out, and a proof strip of firm facts', { skip }, async () => {
  await go(ROOT + '/about');
  assert.ok(await has('.pg-hero [data-wipe] img[src*="about-team"]'), 'team photo with a wipe');
  const proofTxt = await ev(`document.querySelector('[data-block="proof-strip"]')?.textContent || ''`);
  assert.match(proofTxt, /Made by accountants/);
  assert.match(proofTxt, /Company no\. \d+/);
  assert.match(proofTxt, /Birmingham/);
});

test('About: values with photos, the story timeline, a people split, company details', { skip }, async () => {
  assert.equal(await count('.r3-values > li'), 3);
  assert.equal(await count('.r3-values > li img'), 3, 'each value has a photo');
  await inOrder(['[data-block="proof-strip"]', '.r3-values', '.tp-timeline', '[data-block="people-split"]', '.tp-company-card']);
  assert.ok(await has('[data-block="people-split"] img[src*="about-accountant"]'));
});

// ---------- MTD checker ----------
test('MTD checker: the tool is in the hero and starts above the fold', { skip }, async () => {
  await go(ROOT + '/tools/mtd-checker');
  assert.ok(await has('.pg-hero .ct-tool'), 'in the hero');
  assert.ok(await ev(`document.querySelector('.ct-tool input').getBoundingClientRect().top < innerHeight`), 'first input above the fold');
});

test('MTD checker: answer and timeline sit to the right of the inputs on a wide screen', { skip }, async () => {
  assert.ok(await ev(`document.querySelector('.ct-step-answer').getBoundingClientRect().left > document.querySelector('.ct-money').getBoundingClientRect().right`), 'side by side');
});

test('MTD checker: "What to do next" cards, related reading and a close', { skip }, async () => {
  assert.ok(await count('#next .r3-next > li') >= 3, 'next-step cards');
  await inOrder(['.pg-hero', '#next', '#faq']);
});
