// Step 2 redo, group 2 (15 Dec 2026, docs/PAGES_REDESIGN_PLAN_V2.md §5): /app, /accountants and /pricing built from the blocks. Run: npm run build, then node --test tests/site/redo-2.test.mjs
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
const txt = (s) => ev(`(document.querySelector(${JSON.stringify(s)})?.textContent||'').replace(/\\s+/g,' ').trim()`);
const faqLd = () => ev(`[...document.querySelectorAll('script[type="application/ld+json"]')].filter(s=>s.textContent.includes('FAQPage')).length`);
const screens = () => ev(`document.documentElement.scrollHeight / innerHeight`);

// ---------- /app ----------
test('app: navy hero with the phone drawing, store buttons and a QR code to this page', { skip }, async () => {
  await go(ROOT + '/app');
  assert.ok(await ev(`!!document.querySelector('[data-hdr-dark="true"] .pg-hero .deco .pm-phone')`), 'navy hero with the phone motif');
  assert.equal(await ev(`getComputedStyle(document.querySelector('.ap-navy .pg-hero')).backgroundColor === 'rgb(255, 255, 255)'`), false, 'hero is not white');
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .ap-store').length`), 2);
  assert.match(await txt('.pg-hero .ap-stores'), /Coming soon to/, 'stores say Coming soon until the apps are approved');
  assert.ok(await ev(`!!document.querySelector('.ap-qr svg') && !!document.querySelector('.ap-qr').offsetParent`), 'QR shown on desktop');
  assert.match(await txt('.ap-qr'), /kownt\.ai\/app/);
  assert.ok(await ev(`!!document.querySelector('.pg-hero .ap-fan')`), 'phone fan in the hero');
});

test('app: true proof facts, and the apps are honestly "coming soon"', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('[data-block="proof-strip"]')`));
  assert.match(await txt('[data-block="proof-strip"]'), /Phone apps coming soon/);
});

test('app: one navy band with the phone swiping through four real screens', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('[data-block="navy-band"]').length`), 1);
  const t = await txt('[data-block="navy-band"]');
  for (const w of ['Home', 'Transactions', 'VAT', 'Reports']) assert.ok(t.includes(w), w);
});

test('app: receipt snap demo is labelled, and an owner photo with the phone', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('.bk-snap, [data-block="receipt-snap"]')`), 'receipt snap');
  assert.match(await ev(`document.querySelector('.bk-snap, [data-block="receipt-snap"]').closest('section').textContent`), /Demo/);
  assert.ok(await ev(`!!document.querySelector('[data-block="people-split"] img')`), 'people photo');
});

test('app: questions with search, sent once as FAQ data', { skip }, async () => {
  assert.ok(await ev(`document.querySelectorAll('.bk-faq .fq').length`) >= 4);
  assert.equal(await faqLd(), 1);
  assert.ok(await screens() >= 7, `long enough: ${await screens()}`);
});

test('app: on a phone the QR code is hidden and everything fits', { skip }, async () => {
  await go(ROOT + '/app', 390, 844, true);
  assert.equal(await ev(`!!document.querySelector('.ap-qr')?.offsetParent`), false);
  assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true);
});

// ---------- /accountants ----------
test('accountants: hero photo with a sample client list chip and the network drawing', { skip }, async () => {
  await go(ROOT + '/accountants');
  assert.ok(await ev(`!!document.querySelector('.pg-hero .deco .m-net')`));
  assert.ok(await ev(`document.querySelectorAll('.pg-hero .r2-clients li').length`) >= 3, 'client list chip');
  assert.match(await txt('.pg-hero .r2-clients'), /Sample/);
});

test('accountants: proof strip of practice facts', { skip }, async () => {
  const t = await txt('[data-block="proof-strip"]');
  assert.match(t, /Free for your firm/);
  assert.match(t, /25% partner price/);
  assert.match(t, /Every client in one place/);
});

test('accountants: "A client\'s month" scroll story with four steps', { skip }, async () => {
  assert.match(await txt('#acMonth h2'), /client’s month/);
  assert.equal(await ev(`document.querySelectorAll('#acMonth .bk-mobile figure').length`), 4);
});

test('accountants: shared-entry chat labelled Sample; who pays and firm slider kept', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('.bk-chat')`));
  assert.match(await txt('.bk-chat'), /Sample/);
  assert.ok(await ev(`!!document.querySelector('#acClients') && !!document.querySelector('#ppFirm input[type=range]')`));
});

test('accountants: FAQ explorer once as data, navy close, at most one navy band, 9+ screens', { skip }, async () => {
  assert.ok(await ev(`document.querySelectorAll('.bk-faq .fq').length`) >= 5);
  assert.equal(await faqLd(), 1);
  assert.ok(await ev(`!!document.querySelector('.ac-close.close')`));
  assert.ok(await ev(`document.querySelectorAll('[data-block="navy-band"]').length`) <= 1);
  assert.ok(await screens() >= 9, `9+ screens: ${await screens()}`);
});

test('accountants: fits a phone', { skip }, async () => {
  await go(ROOT + '/accountants', 390, 844, true);
  assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true);
  assert.ok(await ev(`!!document.querySelector('#acClients').offsetParent`));
});
