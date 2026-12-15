// Pricing page tools (15 Dec 2026, docs/PAGES_DESIGN_PLAN.md). Run: npm run build, then node --test tests/site/pricing-page.test.mjs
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

test('Pricing calculator: businesses stepper adds up with VAT and says it out loud', { skip }, async () => {
  await go(ROOT + '/pricing');
  const t = (s) => ev(`document.querySelector('${s}')?.textContent.replace(/\\s+/g,' ').trim()`);
  assert.ok(await ev(`!!document.querySelector('#ppCalc [aria-live]')`), 'result is announced');
  assert.match(await t('#ppCalc .pp-total'), /£22\.80/);
  assert.equal(await ev(`document.querySelector('#ppCalc [data-step="-1"]').disabled`), true, 'cannot go below one');
  await ev(`document.querySelector('#ppCalc [data-step="1"]').click()`);
  await ev(`document.querySelector('#ppCalc [data-step="1"]').click()`);
  assert.ok(await wait(`document.querySelector('#ppCalc .pp-count').textContent.trim()==='3'`), 'three businesses');
  assert.match(await t('#ppCalc .pp-total'), /£68\.40/);
  assert.match(await t('#ppCalc .pp-net'), /£57/);
});

test('Accountant slider: clients times the partner price, with the saving', { skip }, async () => {
  await ev(`(()=>{const r=document.querySelector('#ppFirm input[type=range]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(r,'10');r.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await wait(`/£142\.50/.test(document.querySelector('#ppFirm .pp-firm-net').textContent)`), 'firm pays £142.50');
  assert.match(await ev(`document.querySelector('#ppFirm .pp-firm-save').textContent`), /£47\.50/);
});

test('Trial timeline: start, two reminders, end, from the real trial length', { skip }, async () => {
  const days = await ev(`[...document.querySelectorAll('.pp-trial li [data-day]')].map(e=>+e.dataset.day)`);
  assert.deepEqual(days, [1, 23, 29, 30]);
  await ev(`document.querySelector('.pp-trial').scrollIntoView({block:'center'})`);
  assert.ok(await wait(`document.querySelector('.pp-trial').classList.contains('in')`), 'line draws when seen');
});

test('Pricing: hero has coins and a receipt; the plan cards count £19 up and end on it', { skip }, async () => {
  await go(ROOT + '/pricing');
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .m-coin').length`), 2);
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .m-receipt').length`), 1);
  // Step 2 redo: the home page's PlanCards replace the two plain cards.
  assert.ok(await ev(`!!document.querySelector('.bk-plans[data-variant="full"] .plan.main .stepper')`), 'business card has its stepper');
  assert.ok(await ev(`!!document.querySelector('.bk-plans .plan.firm input[type=range]')`), 'firm card has its slider');
  await ev(`document.querySelector('.bk-plans').scrollIntoView({block:'center'})`);
  assert.ok(await wait(`document.querySelector('.bk-plans .plan.main .price b').textContent.trim()==='£19'`, 5000), 'ends on £19');
});

test('Pricing: trial length counts up; questions are an explorer, sent once as FAQ data', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('.pp-trial-big [data-count]')?.getAttribute('data-count')`), '30');
  assert.ok(await ev(`document.querySelectorAll('.bk-faq .fq').length`) >= 6);
  assert.ok(await ev(`document.querySelector('.bk-faq').textContent.includes('Is VAT included?')`));
  assert.equal(await ev(`[...document.querySelectorAll('script[type="application/ld+json"]')].filter(s=>s.textContent.includes('FAQPage')).length`), 1);
});

test('Pricing tools work on a phone and fit', { skip }, async () => {
  await go(ROOT + '/pricing', 390, 844, true);
  assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true);
  await ev(`document.querySelector('#ppCalc [data-step="1"]').click()`);
  assert.ok(await wait(`/£45\.60/.test(document.querySelector('#ppCalc .pp-total').textContent)`));
});
