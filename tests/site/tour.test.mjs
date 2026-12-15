// Product tour story check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/tour.test.mjs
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
  const port = 10700 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/tour-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

// scroll the pinned tour to the middle-late part of step i (0..2), at sub-progress f
const at = async (i, f = 0.7) => { await ev(`(()=>{const p=document.querySelector('#tourPin'),top=p.getBoundingClientRect().top+scrollY,run=p.offsetHeight-innerHeight;scrollTo(0,top+run*((${i}+${f})/3))})()`); await sleep(1300); };
const vis = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return null;const c=getComputedStyle(e);return c.visibility!=='hidden'&&+c.opacity>0.9})()`);
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const box = (sel) => ev(`(()=>{const b=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect();return{l:b.left,t:b.top,r:b.right,b:b.bottom}})()`);
const inside = (a, o) => a.l >= o.l - 1 && a.t >= o.t - 1 && a.r <= o.r + 1 && a.b <= o.b + 1;
const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

test('tour: one story layer per step, sitting on the laptop screen', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('#lscr .tov').length`), 3);
});

test('tour step 1: the row lights up, the AI suggestion appears, and approving it adds a line', { skip }, async () => {
  await at(0);
  assert.ok(await vis('#lscr .tov[data-k="0"]'), 'step 1 layer shows');
  assert.ok(await vis('#lscr .tov[data-k="0"] .hl'), 'the Harbour View row is highlighted');
  assert.ok(await vis('#lscr .tov[data-k="0"] .tc'), 'AI suggestion card shows');
  assert.match(await txt('#lscr .tov[data-k="0"] .tc'), /Subsistence/);
  assert.match(await txt('#tCount'), /690 of 714/);
  const scr = await box('#lscr');
  for (const s of ['.tc', '.hl', '.tbar']) assert.ok(inside(await box(`#lscr .tov[data-k="0"] ${s}`), scr), `${s} stays on the screen`);
  assert.ok(!hit(await box('#lscr .tov[data-k="0"] .tc'), await box('#lscr .tov[data-k="0"] .hl')), 'the card does not cover the row it points at');
  await ev(`document.querySelector('#tApprove').click()`); await sleep(500);
  assert.match(await txt('#tApprove'), /Approved/);
  assert.match(await txt('#tCount'), /691 of 714/);
  await ev(`document.querySelector('#tApprove').click()`); await sleep(300);
  assert.match(await txt('#tCount'), /691 of 714/, 'approving twice counts once');
});

test('tour step 2: VAT callout points at Box 5 with the amount and due date', { skip }, async () => {
  await at(1);
  assert.ok(await vis('#lscr .tov[data-k="1"]'));
  assert.equal(await vis('#lscr .tov[data-k="0"]'), false, 'step 1 layer hidden');
  const t = await txt('#lscr .tov[data-k="1"] .tc');
  assert.match(t, /£39\.19/); assert.match(t, /7 November 2026/);
  assert.ok(await vis('#lscr .tov[data-k="1"] .hl'), 'Box 5 is highlighted');
});

test('tour step 3: the report is explained in plain words', { skip }, async () => {
  await at(2);
  assert.ok(await vis('#lscr .tov[data-k="2"]'));
  const t = await txt('#lscr .tov[data-k="2"] .tc');
  assert.match(t, /£28,936\.54/); assert.match(t, /£34,273\.74/); assert.match(t, /84p/);
  const scr = await box('#lscr');
  assert.ok(inside(await box('#lscr .tov[data-k="2"] .tc'), scr));
});

test('tour: the story builds with scroll, not all at once', { skip }, async () => {
  await at(1, 0.02);
  const early = await ev(`document.querySelector('#lscr .tov[data-k="1"]').dataset.a`);
  await at(1, 0.8);
  const late = await ev(`document.querySelector('#lscr .tov[data-k="1"]').dataset.a`);
  assert.ok(+late > +early, `stage should grow with scroll (early ${early}, late ${late})`);
});

// ---- scroll motion (11 Dec 2026, second pass) ----
const tf = (sel) => ev(`(()=>{const m=new DOMMatrix(getComputedStyle(document.querySelector(${JSON.stringify(sel)})).transform);return{a:m.a,d:m.d,f:m.m42,iden:m.isIdentity,m22:m.m22}})()`);

test('tour scroll: the laptop lid opens as the section comes up', { skip }, async () => {
  await ev(`(()=>{const p=document.querySelector('#tourPin');scrollTo(0,p.getBoundingClientRect().top+scrollY-innerHeight*0.6)})()`); await sleep(900);
  const half = await tf('#laptop .lid');
  assert.ok(!half.iden && half.m22 < 0.97, `lid is tilted on the way in (m22 ${half.m22})`);
  await at(0, 0.3);
  assert.ok((await tf('#laptop .lid')).iden, 'lid fully open once pinned');
});

test('tour scroll: screens move in the scroll direction', { skip }, async () => {
  await at(1, 0.5);
  const pos = await ev(`[...document.querySelectorAll('#tourCam > img')].map(i=>i.dataset.pos)`);
  assert.deepEqual(pos, ['prev', 'on', 'next']);
  assert.ok((await tf('#tourCam > img:nth-of-type(1)')).f < -5, 'the old screen moves up');
  assert.ok((await tf('#tourCam > img:nth-of-type(3)')).f > 5, 'the next screen waits below');
});

test('tour scroll: the camera pushes in during a step and is back out at the change', { skip }, async () => {
  await at(1, 0.01); const s0 = (await tf('#tourCam')).a;
  await at(1, 0.6); const s1 = (await tf('#tourCam')).a;
  assert.ok(s0 < 1.01, `starts wide (${s0})`);
  assert.ok(s1 > 1.025, `pushes in (${s1})`);
  for (const s of ['.tc', '.hl']) assert.ok(inside(await box(`#lscr .tov[data-k="1"] ${s}`), await box('#lscr')), `${s} stays on the screen while zoomed`);
});

test('tour scroll: VAT boxes are ticked one by one before Box 5 lights up', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('#lscr .tov[data-k="1"] .vt').length`), 7);
  const shown = () => ev(`[...document.querySelectorAll('#lscr .tov[data-k="1"] .vt')].filter(t=>+getComputedStyle(t).opacity>0.9).length`);
  await at(1, 0.15);
  const some = await shown();
  assert.ok(some > 0 && some < 7, `part way: ${some} ticked`);
  assert.equal(await vis('#lscr .tov[data-k="1"] .hl'), false, 'Box 5 waits for the check');
  await at(1, 0.5);
  assert.equal(await shown(), 7, 'all seven ticked');
  assert.ok(await vis('#lscr .tov[data-k="1"] .hl'), 'then Box 5 lights up');
});
