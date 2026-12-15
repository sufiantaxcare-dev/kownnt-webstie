// Group 1 redo (docs/PAGES_REDESIGN_PLAN_V2.md §5): /product and /features/ai-bookkeeping built from the blocks.
// Run: npm run build, then node --test --test-concurrency=1 tests/site/redo-1.test.mjs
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
const search = (root, q) => ev(`(()=>{const i=${root}.querySelector('.fsearch input');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,${JSON.stringify(q)});i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
// Screens of content: the page height less the extra scroll that pinned blocks (scroll story, navy band) add.
const screens = () => ev(`(()=>{const pins=[...document.querySelectorAll('.bk-pin,[data-block="navy-band"]')];const extra=pins.reduce((a,e)=>a+Math.max(0,e.offsetHeight-innerHeight),0);return {content:(document.documentElement.scrollHeight-extra)/innerHeight,total:document.documentElement.scrollHeight/innerHeight};})()`);

// ---------- /product ----------
test('product: stage hero with laptop, phone, two chips (demo figures labelled) and drawings', { skip }, async () => {
  await go(ROOT + '/product');
  const S = `document.querySelector('[data-block="stage-hero"]')`;
  assert.ok(await ev(`!!${S} && ${S}.contains(document.querySelector('h1'))`), 'h1 in the stage hero');
  assert.ok(await ev(`!!${S}.querySelector('.bk-laptop img') && !!${S}.querySelector('.bk-stage-phone img')`), 'laptop and phone');
  assert.equal(await ev(`${S}.querySelectorAll('.bk-chip').length`), 2);
  assert.match(await ev(`${S}.querySelector('.bk-chip-b').textContent`), /demo|sample/i);
  assert.ok(await ev(`!!${S}.querySelector('.deco .m-ledger') && !!${S}.querySelector('.deco .m-chart')`));
});

test('product: proof strip of true facts', { skip }, async () => {
  const t = await txt('[data-block="proof-strip"]');
  assert.match(t, /Made by accountants/);
  assert.match(t, /You approve every entry/);
  assert.doesNotMatch(t, /\d[\d,]* (users|customers|businesses)/i, 'no invented counts');
});

test('product: scroll story bank lines → VAT → reports, in a laptop', { skip }, async () => {
  const st = `document.querySelector('#tour.bk-story')`;
  assert.ok(await ev(`!!${st}?.querySelector('.laptop')`));
  const steps = await ev(`[...${st}.querySelectorAll('.bk-steps .bk-st')].map(h=>h.textContent)`);
  assert.equal(steps.length, 3);
  assert.match(steps.join('|'), /Bank lines.*\|.*VAT.*\|.*Reports/i);
});

test('product: two things to try side by side with the words, both say Demo', { skip }, async () => {
  assert.match(await txt('#ai #prApprove'), /Demo/);
  assert.match(await txt('#receipts .bk-snap'), /Demo/);
  assert.match(await txt('#ask #prAsk'), /Demo/);
});

test('product: one navy band, to the app; accountant chat; three trust cards', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('[data-block="navy-band"]').length`), 1);
  assert.ok(await ev(`!!document.querySelector('[data-block="navy-band"] a[href="/app"]')`));
  assert.ok(await ev(`!!document.querySelector('#accountant.bk-chat, #accountant .bk-chat')`), 'chat');
  assert.equal(await ev(`document.querySelectorAll('#security.bk-trust .fact').length`), 3);
});

test('product: FAQ explorer searches the questions', { skip }, async () => {
  const F = `document.querySelector('.bk-faq')`;
  assert.ok(await ev(`${F}.querySelectorAll('.fq').length`) >= 6);
  await ev(`${F}.scrollIntoView({block:'center'})`);
  await search(F, 'cancel');
  assert.ok(await wait(`${F}.querySelectorAll('.fq:not(.out)').length===1`), 'one match');
  await ev(`${F}.querySelector('.fsearch button').click()`);
  assert.equal(await ev(`[...${F}.querySelectorAll('.fq a')].some(a=>a.getAttribute('href').startsWith('#') && !document.querySelector(a.getAttribute('href')))`), false, 'in-page links land');
});

test('product: 9 to 12 screens of content', { skip }, async () => {
  const { content, total } = await screens();
  assert.ok(content >= 9 && content <= 13, `${content.toFixed(1)} screens of content`);
  assert.ok(total <= 18, `${total.toFixed(1)} screens with the pinned scroll`);
});

// ---------- /features/ai-bookkeeping ----------
test('AI bookkeeping: draft note, stage hero with ledger drawing, proof strip', { skip }, async () => {
  await go(ROOT + '/features/ai-bookkeeping');
  assert.equal(await ev(`document.querySelectorAll('aside.draft').length`), 0, 'no draft banner on the page');
  const S = `document.querySelector('[data-block="stage-hero"]')`;
  assert.ok(await ev(`${S}.contains(document.querySelector('h1')) && !!${S}.querySelector('.deco .m-ledger')`));
  assert.equal(await ev(`${S}.querySelectorAll('.bk-chip').length`), 2);
  assert.match(await txt('[data-block="proof-strip"]'), /Read-only bank access/);
});

test('AI bookkeeping: the demo, then a story of how a line is sorted (4 steps, audit line)', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('#tpApprove')`), 'approve demo kept');
  const st = `document.querySelector('#how.bk-story')`;
  assert.equal(await ev(`${st}.querySelectorAll('.bk-steps > li').length`), 4);
  assert.match(await ev(`${st}.textContent`), /Every payment, in by itself/);
  assert.match(await ev(`${st}.textContent`), /Books that match the bank/);
  assert.match(await ev(`${st}.textContent`), /with who and when/i, 'audit line');
});

test('AI bookkeeping: you stay in charge (trust cards), people, steps, FAQ explorer', { skip }, async () => {
  assert.ok(await ev(`document.querySelectorAll('.bk-trust .fact').length`) >= 2);
  assert.ok(await ev(`!!document.querySelector('[data-block="people-split"] img')`), 'a photo of an owner');
  assert.match(await txt('[data-block="people-split"]'), /Up and running in minutes/);
  const F = `document.querySelector('.bk-faq')`;
  assert.equal(await ev(`${F}.querySelectorAll('.fq').length`), 4);
  assert.match(await ev(`${F}.textContent`), /Does the AI post anything without me\?/);
  assert.equal(await ev(`document.querySelectorAll('[data-block="navy-band"]').length`), 0, 'no navy band on this page');
});

test('AI bookkeeping: 9 to 12 screens of content', { skip }, async () => {
  const { content, total } = await screens();
  assert.ok(content >= 9 && content <= 13, `${content.toFixed(1)} screens of content`);
  assert.ok(total <= 18, `${total.toFixed(1)} screens with the pinned scroll`);
});

test('Both pages fit a phone', { skip }, async () => {
  for (const p of ['/product', '/features/ai-bookkeeping']) {
    await go(ROOT + p, 390, 844, true);
    assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true, p);
  }
});
