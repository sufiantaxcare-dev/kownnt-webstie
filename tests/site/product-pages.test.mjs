// Product, app and accountants pages: drawings, motion and things to try (15 Dec 2026, docs/PAGES_DESIGN_PLAN.md).
// Run: npm run build, then node --test tests/site/product-pages.test.mjs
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
const txt = (s) => ev(`(document.querySelector(${JSON.stringify(s)})?.textContent||'').replace(/\s+/g,' ').trim()`);

// ---------- /product ----------
test('product: ledger and chart drawings behind the stage hero', { skip }, async () => {
  await go(ROOT + '/product');
  assert.ok(await ev(`!!document.querySelector('[data-block="stage-hero"] .deco .m-ledger') && !!document.querySelector('[data-block="stage-hero"] .deco .m-chart')`));
});

test('product: jump chips follow the section you are reading', { skip }, async () => {
  const hrefs = await ev(`[...document.querySelectorAll('.pr-jump a')].map(a=>a.getAttribute('href'))`);
  assert.deepEqual(hrefs, ['#tour', '#ai', '#receipts', '#checks', '#ask', '#accountant', '#security']);
  // Let the pinned blocks settle their height first, then scroll (again inside the wait in case the layout moved).
  await sleep(1000);
  assert.ok(await wait(`(document.querySelector('#checks').scrollIntoView({block:'start'}), document.querySelector('.pr-jump a[aria-current]')?.getAttribute('href')==='#checks')`), 'Checks chip is current');
  assert.ok(await ev(`getComputedStyle(document.querySelector('.pr-jump')).position==='sticky'`), 'chips stay in view');
});

test('product: approve-a-line demo approves, removes the duplicate, and says Demo', { skip }, async () => {
  await ev(`document.querySelector('#prApprove').scrollIntoView({block:'center'})`);
  assert.match(await txt('#prApprove'), /Demo/);
  assert.match(await txt('#prApprove .pr-left'), /3 to check/);
  await ev(`document.querySelector('#prApprove li[data-k="0"] button[data-act="approve"]').click()`);
  assert.ok(await wait(`document.querySelector('#prApprove li[data-k="0"]').dataset.state==='approved'`));
  await ev(`document.querySelector('#prApprove li[data-k="2"] button[data-act="remove"]').click()`);
  assert.ok(await wait(`document.querySelector('#prApprove li[data-k="2"]').dataset.state==='removed'`));
  assert.match(await txt('#prApprove .pr-left'), /1 to check/);
  await ev(`document.querySelector('#prApprove li[data-k="1"] button[data-act="approve"]').click()`);
  assert.ok(await wait(`/All checked/.test(document.querySelector('#prApprove .pr-left').textContent)`));
  await ev(`document.querySelector('#prApprove [data-act="reset"]').click()`);
  assert.ok(await wait(`document.querySelectorAll('#prApprove li[data-state="todo"]').length===3`), 'start again');
});

test('product: ask demo answers a suggested question and says Demo', { skip }, async () => {
  await ev(`document.querySelector('#ask').scrollIntoView({block:'center'})`);
  assert.match(await txt('#prAsk'), /Demo/);
  await ev(`document.querySelector('#prAsk .pr-sugg button').click()`);
  assert.ok(await wait(`(document.querySelector('#prAsk .pr-a')?.textContent||'').length>20`, 6000), 'an answer appears');
  assert.ok(await ev(`!!document.querySelector('#prAsk [aria-live]')`));
});

test('product: bank check figures count up', { skip }, async () => {
  assert.ok(await ev(`document.querySelectorAll('#checks [data-count]').length`) >= 2);
});

// ---------- /app ----------
test('app: phone drawing behind the hero, QR code to this page on desktop', { skip }, async () => {
  await go(ROOT + '/app');
  assert.ok(await ev(`!!document.querySelector('.pg-hero .deco .pm-phone')`));
  assert.ok(await ev(`!!document.querySelector('.ap-qr svg') && !!document.querySelector('.ap-qr').offsetParent`), 'QR shown on desktop');
  assert.match(await txt('.ap-qr'), /kownt\.ai\/app/);
});

// The carousel and the phone-fit check moved to tests/site/redo-2.test.mjs (step 2 redo: the navy band replaces the carousel).

// ---------- /accountants ----------
test('accountants: network drawing behind the hero', { skip }, async () => {
  await go(ROOT + '/accountants');
  assert.ok(await ev(`!!document.querySelector('.pg-hero .deco .m-net')`));
});

test('accountants: sample client list, choose who pays, the firm bill follows', { skip }, async () => {
  await ev(`document.querySelector('#acClients').scrollIntoView({block:'center'})`);
  assert.match(await txt('#acClients'), /Sample/);
  assert.equal(await ev(`document.querySelectorAll('#acClients .ac-client').length`), 4);
  assert.match(await txt('#acClients .ac-bill-net'), /£28\.50/);
  await ev(`document.querySelector('#acClients .ac-client[data-k="2"] button[data-pay="firm"]').click()`);
  assert.ok(await wait(`/£42\.75/.test(document.querySelector('#acClients .ac-bill-net').textContent)`), 'bill goes up by £14.25');
  assert.equal(await ev(`document.querySelector('#acClients .ac-client[data-k="2"] button[data-pay="firm"]').getAttribute('aria-pressed')`), 'true');
  await ev(`document.querySelector('#acClients .ac-client[data-k="0"] button[data-pay="client"]').click()`);
  assert.ok(await wait(`/£28\.50/.test(document.querySelector('#acClients .ac-bill-net').textContent)`), 'and down again');
  assert.ok(await ev(`!!document.querySelector('#acClients [aria-live]')`));
});

test('accountants: firm cost slider is on the page', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('#ppFirm input[type=range]')`));
});

test('accountants: fits a phone with the client list', { skip }, async () => {
  await go(ROOT + '/accountants', 390, 844, true);
  assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true);
  assert.ok(await ev(`!!document.querySelector('#acClients').offsetParent`));
});
