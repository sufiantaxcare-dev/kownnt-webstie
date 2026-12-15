// Pricing scroll animation check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/pricescroll.test.mjs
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
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/pricescroll-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
// Put the top of the price cards at a fraction of the viewport height, then let the frame settle.
const at = async (f) => { await ev(`(()=>{const p=document.querySelector('#pricing .plans');scrollTo(0,scrollY+p.getBoundingClientRect().top-innerHeight*${f})})()`); await sleep(350); };
const pp = () => ev(`+getComputedStyle(document.querySelector('#pricing')).getPropertyValue('--pp')`);
const tx = (sel) => ev(`(()=>{const t=getComputedStyle(document.querySelector(${JSON.stringify(sel)})).translate;return t==='none'?0:parseFloat(t)})()`);
const ty = (sel) => ev(`new DOMMatrix(getComputedStyle(document.querySelector(${JSON.stringify(sel)})).transform).m42`);

test('pricing scroll: the cards start apart and meet as the section comes up', { skip }, async () => {
  await at(0.92);
  const low = await pp();
  assert.ok(low < 0.4, `progress starts low (${low})`);
  assert.ok(await tx('#pricing .plan.main') < -20, 'business card starts off to the left');
  assert.ok(await tx('#pricing .plan.firm') > 20, 'firm card starts off to the right');
  await at(0.62);
  const mid = await pp();
  assert.ok(mid > low && mid < 1, `progress grows with the scroll (${mid})`);
  await at(0.2);
  assert.equal(await pp(), 1, 'settled when the cards are up the screen');
  assert.equal(await tx('#pricing .plan.main'), 0);
  assert.equal(await tx('#pricing .plan.firm'), 0);
});

test('pricing scroll: the £ coins drift at their own speed', { skip }, async () => {
  await at(0.7); const a = await ty('#pricing .p-coin1');
  await at(0.1); const b = await ty('#pricing .p-coin1');
  assert.ok(Math.abs(a - b) > 20, `coin moves with the scroll (${a} → ${b})`);
});

test('pricing scroll: the firm slider sweeps up to 10 clients once', { skip }, async () => {
  await ev('scrollTo(0,0)'); await sleep(200); await send('Page.reload'); await sleep(2200);
  await ev(`document.querySelector('#pricing .plans').scrollIntoView({block:'center'})`);
  await sleep(250);
  const early = parseInt(await ev(`document.querySelector('#firmNLabel').textContent`), 10);
  assert.ok(early < 10, `starts low (${early})`);
  await sleep(2000);
  assert.match(await ev(`document.querySelector('#firmNLabel').textContent`), /^10 clients$/);
  assert.match(await ev(`document.querySelector('#firmOut').textContent`), /£142\.50/);
});

test('pricing scroll on a phone: cards rise instead of sliding, nothing spills sideways', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(500); await at(0.9);
  assert.equal(await tx('#pricing .plan.main'), 0, 'no sideways slide on a phone');
  const over = await ev(`[...document.querySelectorAll('#pricing .plans, #pricing .plan')].filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1}).length`);
  assert.equal(over, 0);
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
});

test('pricing scroll with reduced motion: cards sit still', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await ev('scrollTo(0,0)'); await sleep(200); await send('Page.reload'); await sleep(2200);
  await at(0.92);
  assert.equal(await tx('#pricing .plan.main'), 0);
  assert.equal(await tx('#pricing .plan.firm'), 0);
  assert.match(await ev(`document.querySelector('#firmNLabel').textContent`), /^10 clients$/);
  await send('Emulation.setEmulatedMedia', { features: [] });
});
