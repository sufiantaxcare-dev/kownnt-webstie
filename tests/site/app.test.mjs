// Mobile app section scroll check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/app.test.mjs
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
  const port = 12500 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/app-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

// scroll the pinned app section to step i (0..3) at sub-progress f
const at = async (i, f) => { await ev(`(()=>{const p=document.querySelector('#appPin'),top=p.getBoundingClientRect().top+scrollY,run=p.offsetHeight-innerHeight;scrollTo(0,top+run*((${i}+${f})/4))})()`); await sleep(700); };
// where each screen sits, as a share of the phone screen width (0 = in view, -1 = off left, 1 = off right)
const screens = () => ev(`(()=>{const s=document.querySelector('#appStack').getBoundingClientRect();return [...document.querySelectorAll('#appStack img')].map(i=>{const b=i.getBoundingClientRect();return +(((b.left+b.width/2)-(s.left+s.width/2))/s.width).toFixed(2)})})()`);
const chipOp = (k) => ev(`+getComputedStyle(document.querySelector('.app-stage .chip[data-k="${k}"]')).opacity`);

test('app scroll: screens sit side by side like app tabs', { skip }, async () => {
  await at(1, 0.4);
  const x = await screens();
  assert.ok(Math.abs(x[1]) < 0.05, `step 2 screen in view (${x})`);
  assert.ok(x[0] < -0.85, `step 1 screen off to the left (${x})`);
  assert.ok(x[2] > 0.85, `step 3 screen waiting on the right (${x})`);
});

test('app scroll: between steps the next screen glides in with the scroll', { skip }, async () => {
  await at(1, 0.88);
  const x = await screens();
  assert.ok(x[2] > 0.05 && x[2] < 0.95, `step 3 screen part way in (${x})`);
  assert.ok(x[1] < -0.05 && x[1] > -0.95, `step 2 screen part way out (${x})`);
  await at(1, 0.94);
  const y = await screens();
  assert.ok(y[2] < x[2], 'it keeps moving as you scroll');
});

test('app scroll: the step line fills as you scroll through a step', { skip }, async () => {
  await at(1, 0.4);
  const f = await ev(`[...document.querySelectorAll('#appSteps li')].map(l=>+l.style.getPropertyValue('--f'))`);
  assert.equal(f[0], 1, 'finished step is full');
  assert.ok(f[1] > 0.25 && f[1] < 0.55, `current step part filled (${f[1]})`);
  assert.equal(f[2], 0);
});

test('app scroll: a progress ring fills round the phone, with a dot per step', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('.app-stage .pring .pdot').length`), 4);
  await at(0, 0.5); const a = await ev(`parseFloat(getComputedStyle(document.querySelector('.app-stage .pring .parc')).strokeDashoffset)`);
  await at(2, 0.5); const b = await ev(`parseFloat(getComputedStyle(document.querySelector('.app-stage .pring .parc')).strokeDashoffset)`);
  assert.ok(b < a - 20, `ring fills (${a} → ${b})`);
  assert.equal(await ev(`document.querySelectorAll('.app-stage .pring .pdot.on').length`), 3);
});

test('app scroll: each card slides in with its screen and out again', { skip }, async () => {
  await at(1, 0.4);
  assert.ok(await chipOp(1) > 0.9, 'step 2 card shows');
  assert.ok(await chipOp(0) < 0.1, 'step 1 card gone');
  await at(1, 0.92);
  assert.ok(await chipOp(1) < 0.9, 'fading as the next screen comes');
});

test('app scroll: the phone rises and turns into place as the section arrives', { skip }, async () => {
  const off = () => ev(`(()=>{const p=document.querySelector('.app-stage>.iphone').getBoundingClientRect(),s=document.querySelector('.app-stage').getBoundingClientRect();return (p.top+p.height/2)-(s.top+s.height/2)})()`);
  await ev(`(()=>{const p=document.querySelector('#appPin');scrollTo(0,p.getBoundingClientRect().top+scrollY-innerHeight*0.6)})()`); await sleep(700);
  const early = await off();
  await at(0, 0.4);
  const settled = await off();
  assert.ok(early > 20, `phone starts lower (${early})`);
  assert.ok(Math.abs(settled) < 4, `phone centred once pinned (${settled})`);
});

test('app scroll: clicking a step still goes to it', { skip }, async () => {
  await at(0, 0.4);
  await ev(`document.querySelector('#appSteps li[data-i="3"]').click()`); await sleep(1800);
  assert.equal(await ev(`document.querySelector('#appSteps li[data-i="3"]').dataset.on`), 'true');
  assert.ok(Math.abs((await screens())[3]) < 0.05);
});
