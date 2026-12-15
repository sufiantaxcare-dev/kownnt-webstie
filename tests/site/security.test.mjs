// Security cards check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/security.test.mjs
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
  const port = 13300 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/sec-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

const go = async () => { await ev(`document.querySelector('#security .facts').scrollIntoView({block:'center'})`); await sleep(300); };
const wait = async (expr, ms = 6000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const click = (sel) => ev(`document.querySelector(${JSON.stringify(sel)}).click()`);

test('security: every card has a small live demo with a button', { skip }, async () => {
  const n = await ev(`[...document.querySelectorAll('#security .fact')].map(f=>!!f.querySelector('.fx button'))`);
  assert.deepEqual(n, [true, true, true, true]);
});

test('security: encrypted card scrambles a bank line into what is stored, and back', { skip }, async () => {
  assert.match(await txt('#fxEnc .fx-val'), /£120\.00/, 'starts readable');
  await go();
  assert.ok(await wait(`document.querySelector('#fxEnc').dataset.state==='cipher'`, 4000), 'encrypts once seen');
  assert.ok(await wait(`!/£/.test(document.querySelector('#fxEnc .fx-val').textContent)`, 2000), 'no readable amount when stored');
  await click('#fxEnc button');
  assert.ok(await wait(`/£120\\.00/.test(document.querySelector('#fxEnc .fx-val').textContent)`, 2000), 'decrypts on click');
  assert.equal(await ev(`document.querySelector('#fxEnc').dataset.state`), 'plain');
  assert.match(await ev(`document.querySelector('#fxEnc button').getAttribute('aria-label')||document.querySelector('#fxEnc button').textContent`), /encrypt|stored/i);
});

test('security: the bank can be read but money cannot be moved', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('#fxBank li.ok').length`), 2);
  assert.equal(await ev(`document.querySelectorAll('#fxBank li.no').length`), 1);
  await click('#fxBank li.no button');
  assert.equal(await ev(`document.querySelector('#fxBank').dataset.tried`), 'true');
  assert.ok(await wait(`(()=>{const m=document.querySelector('#fxBank .fx-msg');return !!m.offsetParent&&/read-only/i.test(m.textContent)})()`, 1500), 'explains it is blocked');
});

test('security: two-step sign in types a code and signs you in', { skip }, async () => {
  const n = await ev(`parseInt(document.querySelector('#fxOtp .fx-left').textContent,10)`);
  assert.ok(n >= 1 && n <= 30, `countdown shows seconds left (${n})`);
  assert.equal(await ev(`document.querySelectorAll('#fxOtp .otp i').length`), 6);
  await click('#fxOtp button');
  assert.ok(await wait(`[...document.querySelectorAll('#fxOtp .otp i')].every(i=>/^\\d$/.test(i.textContent))`, 3000), 'six digits typed in');
  assert.ok(await wait(`/Signed in/.test(document.querySelector('#fxOtp').textContent)&&document.querySelector('#fxOtp').dataset.state==='in'`, 2000));
});

test('security: the audit trail adds an entry and flags an edited one', { skip }, async () => {
  assert.ok(await wait(`document.querySelectorAll('#fxAudit li').length===4`, 4000), 'a new entry arrives');
  assert.ok(await ev(`document.querySelector('#fxAudit li').classList.contains('new')`), 'at the top');
  await click('#fxAudit button');
  const last = `document.querySelector('#fxAudit li:last-child')`;
  assert.ok(await ev(`${last}.classList.contains('flag')`), 'old entry is flagged');
  assert.match(await ev(`${last}.textContent`), /flagged/i);
  await click('#fxAudit button');
  assert.equal(await ev(`${last}.classList.contains('flag')`), false, 'undo clears it');
});

test('security: cards tilt toward the pointer and settle when it leaves', { skip }, async () => {
  await go();
  const card = `document.querySelectorAll('#security .fact')[1]`;
  await ev(`(()=>{const c=${card},r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointermove',{clientX:r.right-10,clientY:r.top+10,bubbles:true}))})()`);
  const a = await ev(`${card}.style.getPropertyValue('--ty')`);
  assert.ok(Math.abs(parseFloat(a)) > 1, `tilts (${a})`);
  await ev(`${card}.dispatchEvent(new PointerEvent('pointerleave'))`);
  assert.equal(parseFloat(await ev(`${card}.style.getPropertyValue('--ty')`)), 0);
});

test('security on a phone: demos fit the cards', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(500); await go();
  const over = await ev(`[...document.querySelectorAll('#security .fact')].some(f=>{const r=f.getBoundingClientRect();return [...f.querySelectorAll('*')].some(e=>{const b=e.getBoundingClientRect();return b.width&&(b.right>r.right+1||b.left<r.left-1)})})`);
  assert.equal(over, false);
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
});

test('security with reduced motion: no tilt, demos still work', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await ev('scrollTo(0,0)'); await send('Page.reload'); await sleep(2000); await go();
  const card = `document.querySelectorAll('#security .fact')[1]`;
  await ev(`(()=>{const c=${card},r=c.getBoundingClientRect();c.dispatchEvent(new PointerEvent('pointermove',{clientX:r.right-10,clientY:r.top+10,bubbles:true}))})()`);
  assert.ok(!parseFloat(await ev(`${card}.style.getPropertyValue('--ty')`)), 'no tilt');
  await click('#fxOtp button');
  assert.ok(await wait(`document.querySelector('#fxOtp').dataset.state==='in'`, 1000), 'signs in straight away');
  await send('Emulation.setEmulatedMedia', { features: [] });
});
