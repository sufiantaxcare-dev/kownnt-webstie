// Design layer on the template pages (15 Dec 2026, docs/PAGES_DESIGN_PLAN.md). Run: npm run build, then node --test tests/site/template-pages.test.mjs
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

test('About: people-network motif, and a story timeline that draws when seen', { skip }, async () => {
  await go(ROOT + '/about');
  assert.ok(await ev(`!!document.querySelector('.pg-hero .deco .m-net')`), 'network motif in the hero');
  const n = await ev(`document.querySelectorAll('.tp-timeline > li').length`);
  assert.ok(n >= 3, `timeline has steps (${n})`);
  await ev(`document.querySelector('.tp-timeline').scrollIntoView({block:'center'})`);
  assert.ok(await wait(`document.querySelector('.tp-timeline').classList.contains('in')`), 'line draws');
  assert.ok(await wait(`[...document.querySelectorAll('.tp-timeline > li')].every(l=>l.classList.contains('in'))`, 6000), 'every step shows');
});

test('Sole traders: receipt and calendar motifs, dates timeline in order', { skip }, async () => {
  await go(ROOT + '/sole-traders');
  assert.ok(await ev(`!!document.querySelector('[data-block="stage-hero"] .deco .m-receipt') && !!document.querySelector('[data-block="stage-hero"] .deco .m-calendar')`), 'motifs');
  const dates = await ev(`[...document.querySelectorAll('.tp-dates > li .tp-date')].map(e=>e.textContent.trim())`);
  assert.deepEqual(dates, ['31 Jan 2027', '£30,000', '£20,000']);
  await ev(`document.querySelector('.tp-dates').scrollIntoView({block:'center'})`);
  assert.ok(await wait(`document.querySelector('.tp-dates').classList.contains('in')`), 'timeline draws');
});

test('Sole traders: the MTD start checker answers on the page', { skip }, async () => {
  const form = `document.querySelector('#tpMtd form')`;
  assert.ok(await ev(`!!${form}`), 'checker is on the page');
  await ev(`(()=>{const i=${form}.querySelectorAll('input[inputmode=numeric]')[1];const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,'35000');i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await wait(`/6 April 2027/.test(${form}.querySelector('[aria-live]').textContent)`), 'gives the start date');
});

test('vs Xero: columns motif, sticky header, and "Show only differences"', { skip }, async () => {
  await go(ROOT + '/compare/xero');
  assert.ok(await ev(`!!document.querySelector('.pg-hero .deco .pm-columns')`), 'columns motif');
  assert.equal(await ev(`getComputedStyle(document.querySelector('.tp-compare thead th')).position`), 'sticky');
  const btn = `document.querySelector('#tpDiffs')`;
  assert.equal(await ev(`${btn}.getAttribute('aria-pressed')`), 'false');
  const all = await ev(`${hidden('.tp-compare tbody tr:not(.tp-group)')}.length`);
  await ev(`${btn}.click()`);
  assert.ok(await wait(`${btn}.getAttribute('aria-pressed')==='true'`));
  const shown = await ev(`${hidden('.tp-compare tbody tr:not(.tp-group)')}.map(r=>[r.children[1].textContent.trim(), r.children[2].textContent.trim()])`);
  assert.ok(shown.length > 0 && shown.length < all, `fewer rows (${shown.length} of ${all})`);
  assert.ok(shown.every(([a, b]) => a !== b), 'only rows that differ');
  assert.equal(await ev(`[...document.querySelectorAll('.tp-compare tbody')].filter(b=>b.offsetParent!==null && ![...b.querySelectorAll('tr:not(.tp-group)')].some(r=>r.offsetParent!==null)).length`), 0, 'no empty groups left showing');
  assert.match(await ev(`document.querySelector('.tp-compare-count').textContent`), /\d+ of \d+/);
  await ev(`${btn}.click()`);
  assert.equal(await ev(`${hidden('.tp-compare tbody tr:not(.tp-group)')}.length`), all, 'all rows back');
});

test('AI bookkeeping: ledger motif and an approve-a-line demo, labelled Demo', { skip }, async () => {
  await go(ROOT + '/features/ai-bookkeeping');
  assert.ok(await ev(`!!document.querySelector('[data-block="stage-hero"] .deco .m-ledger')`), 'ledger motif');
  const demo = `document.querySelector('#tpApprove')`;
  assert.match(await ev(`${demo}.textContent`), /Demo/);
  await ev(`${demo}.scrollIntoView({block:'center'})`);
  assert.ok(await wait(`${demo}.querySelectorAll('[data-state="sorting"]').length===0 && ${demo}.querySelectorAll('[data-state="ready"]').length>=2`, 6000), 'lines sort themselves');
  assert.match(await ev(`${demo}.querySelector('.tp-posted').textContent`), /0 of 3/);
  await ev(`${demo}.querySelector('[data-state="ready"] button.tp-approve').click()`);
  assert.ok(await wait(`/1 of 3/.test(${demo}.querySelector('.tp-posted').textContent)`), 'one line in the books');
  assert.equal(await ev(`${demo}.querySelectorAll('[data-state="posted"]').length`), 1);
  // The unclear line needs a choice before it can be approved.
  assert.ok(await ev(`!!${demo}.querySelector('[data-state="needs"] select')`), 'unclear line asks you');
});

test('Template pages fit a phone with their new pieces', { skip }, async () => {
  for (const p of ['/about', '/sole-traders', '/compare/xero', '/features/ai-bookkeeping']) {
    await go(ROOT + p, 390, 844, true);
    assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true, p);
  }
});
