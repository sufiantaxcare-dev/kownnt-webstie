// Pricing section check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/pricing.test.mjs
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 11500 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/pricing-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
  ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const go = async () => { await ev(`document.querySelector('#pricing .plans').scrollIntoView({block:'center'})`); await sleep(2200); };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const click = (sel) => ev(`document.querySelector(${JSON.stringify(sel)}).click()`);

test('pricing: the price counts up to £19 and the business card says everything is included', { skip }, async () => {
  await go();
  assert.match(await txt('#bizPrice'), /^£19$/);
  assert.match(await txt('#pricing .plan.main .pbadge'), /Everything included/);
  assert.ok(await ev(`document.querySelectorAll('#pricing .plan.main li.in').length`) === 8, 'all 8 features tick in');
});

test('pricing: the businesses counter works out the monthly total', { skip }, async () => {
  await go();
  assert.equal(await txt('#bizN'), '1');
  assert.match(await txt('#bizGross'), /£22\.80 a month including VAT/);
  await click('#bizMinus');
  assert.equal(await txt('#bizN'), '1', 'never below one');
  await click('#bizPlus'); await click('#bizPlus'); await sleep(200);
  assert.equal(await txt('#bizN'), '3');
  assert.match(await txt('#bizPrice'), /£57/);
  assert.match(await txt('#bizGross'), /£68\.40 a month including VAT/);
  assert.match(await txt('#bizUnit'), /3 businesses/);
  for (let i = 0; i < 30; i++) await click('#bizPlus');
  assert.equal(await txt('#bizN'), '20', 'stops at 20');
  assert.equal(await ev(`document.querySelector('#bizPlus').disabled`), true);
});

test('pricing: the firm slider shows the cost per month and the 25% saving', { skip }, async () => {
  await go();
  assert.match(await txt('#firmOut'), /£142\.50 \+ VAT a month/);
  assert.match(await txt('#firmSave'), /£47\.50/);
  await ev(`(()=>{const r=document.querySelector('#firmN');r.value=25;r.dispatchEvent(new Event('input',{bubbles:true}))})()`); await sleep(200);
  assert.match(await txt('#firmOut'), /£356\.25 \+ VAT a month/);
  assert.match(await txt('#firmSave'), /£118\.75/);
  assert.match(await txt('#firmNLabel'), /25 clients/);
  assert.equal(await ev(`document.querySelector('#firmN').getAttribute('aria-valuetext')`), '25 clients');
});

test('pricing: the free trial timeline shows today and day 30', { skip }, async () => {
  const steps = await ev(`[...document.querySelectorAll('#pricing .trial li')].map(l=>l.textContent)`);
  assert.equal(steps.length, 2);
  assert.match(steps[0], /Today/); assert.match(steps[0], /no card/i);
  assert.match(steps[1], /Day 30/); assert.match(steps[1], /£19 \+ VAT/);
});

test('pricing on a phone: nothing spills sideways', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(600); await go();
  const over = await ev(`[...document.querySelectorAll('#pricing .plans *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length`);
  assert.equal(over, 0);
});
