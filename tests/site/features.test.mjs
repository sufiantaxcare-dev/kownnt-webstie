// Interactive feature rows and MTD check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/features.test.mjs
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
  const port = 10300 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/features-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

const go = async (sel) => { await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight/2+e.offsetHeight/2)})()`); await sleep(400); };
const wait = async (expr, ms = 8000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(200); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent`);

test('receipts: a three-step snap, read, match demo with real figures', { skip }, async () => {
  const n = await ev(`document.querySelectorAll('#snap .snap-steps button[data-step]').length`);
  assert.equal(n, 3, 'three step buttons');
  const shot = await ev(`(()=>{const i=document.querySelector('#snap .cam img');return i&&{src:i.getAttribute('src'),alt:i.alt,ok:i.complete&&i.naturalWidth>0}})()`);
  assert.ok(shot && /phone-scan/.test(shot.src), 'the phone shows the real kownt.ai scan screen');
  assert.ok(shot.alt.length > 20, 'the screenshot has a useful description');
  assert.equal(await ev(`document.querySelectorAll('#snap .rcpt').length`), 0, 'no hand-drawn receipt');
  assert.match(await txt('#snap .snap-read'), /£23\.00/);
  assert.match(await txt('#snap .snap-read'), /£3\.83/);
  assert.match(await txt('#snap .snap-bank'), /−£23\.00/);
  assert.match(await txt('#snap .snap-bank'), /Harbour View Cafe/);
});

test('receipts: plays to "matched" once in view, then a click takes over', { skip }, async () => {
  await go('#snap');
  assert.ok(await wait(`document.querySelector('#snap').dataset.step==='3'`, 9000), 'demo should reach step 3 by itself');
  assert.ok(await wait(`getComputedStyle(document.querySelector('#snap .snap-bank .matched')).opacity>0.9`, 2500), 'bank line shows Matched');
  await ev(`document.querySelector('#snap .snap-steps button[data-step="1"]').click()`);
  await sleep(3500);
  const s = await ev(`(()=>{const d=document.querySelector('#snap');return{step:d.dataset.step,auto:d.dataset.auto,pressed:d.querySelector('.snap-steps button[data-step="1"]').getAttribute('aria-pressed')}})()`);
  assert.deepEqual(s, { step: '1', auto: 'off', pressed: 'true' });
});

test('ask: greets instead of grey empty text, and answers a VAT question by itself when seen', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('#ask .ask-hello')`), 'a greeting from kownt.ai');
  await go('#ask');
  assert.ok(await wait(`!!document.querySelector('#askBody .a-rows.in')`, 9000), 'answer with working rows should appear');
  assert.match(await txt('#askBody .q-b'), /How much VAT do I owe\?/);
  await ev(`document.querySelector('#askSugg button:nth-child(3)').click()`);
  assert.ok(await wait(`/profit/i.test(document.querySelector('#askBody .q-b').textContent)`, 3000), 'visitor questions still work');
});

test('accountant: tick is off the faces, and a shared entry shows the conversation and the audit line', { skip }, async () => {
  const pos = await ev(`(()=>{const f=document.querySelector('#share').closest('.fart').getBoundingClientRect(),t=document.querySelector('.s-tick').getBoundingClientRect();return (t.left-f.left)/f.width})()`);
  assert.ok(pos >= 0.6, `tick should sit in the top-right corner, at ${(pos * 100).toFixed(0)}%`);
  await go('#share');
  assert.ok(await wait(`document.querySelectorAll('#share .msg.in').length>=2`, 7000), 'two messages appear');
  assert.match(await txt('#share .audit'), /Sundry Expenses/);
  assert.match(await txt('#share'), /−£120\.00/);
  await ev(`document.querySelector('#share [data-role="acct"]').click()`);
  await sleep(300);
  assert.equal(await ev(`document.querySelector('#share').dataset.role`), 'acct');
  assert.match(await txt('#share .who'), /your accountant/i);
  assert.equal(await ev(`document.querySelector('#share [data-role="acct"]').getAttribute('aria-pressed')`), 'true');
});

test('MTD: a live VAT return, boxes 1 to 7, figures count up to the real return', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('.mtd-art img').length`), 0, 'no flat screenshot');
  assert.equal(await ev(`document.querySelectorAll('#vat .vrow').length`), 7);
  assert.equal(await ev(`document.querySelectorAll('.vat-track li').length`), 3);
  await go('#vat');
  assert.ok(await wait(`/£39\\.19/.test(document.querySelector('#vat .vrow[data-box="5"] .v').textContent)`, 6000), 'box 5 counts up to £39.19');
  assert.match(await txt('#vat .vrow[data-box="1"] .v'), /£263\.21/);
  assert.ok(await wait(`/£1,866\\.00/.test(document.querySelector('#vat .vrow[data-box="7"] .v').textContent)`, 3000), 'box 7 arrives last, one row after another');
  assert.ok(await ev(`document.querySelector('#vat .vrow[data-box="5"]').classList.contains('hl')`), 'box 5 stands out');
});

test('MTD: each box opens a plain-English explanation, and no card covers a row', { skip }, async () => {
  await go('#vat');
  await ev(`document.querySelector('#vat .vrow[data-box="4"] button').click()`);
  await sleep(500);
  const open = await ev(`(()=>{const r=document.querySelector('#vat .vrow[data-box="4"]');return{exp:r.querySelector('button').getAttribute('aria-expanded'),h:r.querySelector('.help').getBoundingClientRect().height,t:r.querySelector('.help').textContent}})()`);
  assert.equal(open.exp, 'true');
  assert.ok(open.h > 10, 'explanation is visible');
  assert.match(open.t, /get back/);
  const covered = await ev(`(()=>{const c=document.querySelector('.mtd-art .chip').getBoundingClientRect();return [...document.querySelectorAll('#vat .vrow')].some(r=>{const b=r.getBoundingClientRect();return c.left<b.right&&c.right>b.left&&c.top<b.bottom&&c.bottom>b.top})})()`);
  assert.equal(covered, false, 'the floating card must not cover any VAT box');
});

test('reduced motion: every demo shows its finished state straight away', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.reload'); await sleep(2000);
  const s = await ev(`(()=>({step:document.querySelector('#snap').dataset.step,b5:document.querySelector('#vat .vrow[data-box="5"] .v').textContent,msgs:document.querySelectorAll('#share .msg.in').length}))()`);
  assert.equal(s.step, '3');
  assert.match(s.b5, /£39\.19/);
  assert.ok(s.msgs >= 2);
  await go('#ask');
  assert.ok(await wait(`!!document.querySelector('#askBody .a-rows.in')`, 2500), 'answer shown without typing');
});
