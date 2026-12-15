// Accountant section check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/accountant.test.mjs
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
  const port = 12100 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/acct-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

const go = async () => { await ev(`(()=>{const e=document.querySelector('#share');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight/2+e.offsetHeight/2)})()`); await sleep(300); };
const wait = async (expr, ms = 8000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const vis = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});if(!e)return false;const c=getComputedStyle(e);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.9&&e.getBoundingClientRect().height>0})()`);
const lit = () => ev(`document.querySelectorAll('#acctList li.lit').length`);

test('accountant: the chat plays like a live conversation', { skip }, async () => {
  assert.match(await txt('#share .cat'), /Needs a category/, 'entry starts uncategorised');
  assert.equal(await lit(), 0, 'list not lit before the story');
  await go();
  assert.ok(await wait(`(()=>{const d=document.querySelector('#share .typing.t-o');return d&&getComputedStyle(d).display!=='none'})()`, 3000), 'Jordan is typing first');
  assert.ok(await wait(`document.querySelector('#share .msg.o').classList.contains('in')`, 3000), 'then the question is sent');
  assert.ok(await wait(`/Seen/.test(document.querySelector('#share .seen').textContent)&&getComputedStyle(document.querySelector('#share .seen')).opacity>0.9`, 3000), 'marked as seen');
  assert.ok(await wait(`(()=>{const e=document.querySelector('#share .pres');return !!e.offsetParent&&getComputedStyle(e).opacity>0.9})()`, 2000), 'the accountant comes online');
  assert.match(await txt('#share .pres'), /Your accountant is here/);
  assert.ok(await wait(`(()=>{const d=document.querySelector('#share .typing.t-a');return d&&getComputedStyle(d).display!=='none'})()`, 3000), 'the accountant types');
  assert.ok(await wait(`document.querySelector('#share .msg.a').classList.contains('in')`, 3000), 'then replies');
  assert.ok(await wait(`/Sundry Expenses/.test(document.querySelector('#share .cat').textContent)`, 2500), 'category changes on the entry');
  assert.ok(await wait(`document.querySelector('#share .audit').classList.contains('in')`, 2500), 'audit line follows');
  assert.match(await txt('#share .audit'), /\d{1,2}:\d{2}/, 'audit line has a time');
  assert.ok(await wait(`document.querySelectorAll('#acctList li.lit').length===3`, 2000), 'the three points light up with the story');
});

test('accountant: "Thanks, all sorted" resolves the entry once', { skip }, async () => {
  assert.ok(await wait(`(()=>{const q=document.querySelector('#share .quick');return !!q.offsetParent&&q.getBoundingClientRect().height>0&&getComputedStyle(q).opacity>0.9})()`, 5000), 'quick reply offered');
  await ev(`document.querySelector('#shThanks').click()`);
  assert.ok(await wait(`document.querySelector('#share .msg.me')?.classList.contains('in')`, 2500), 'your reply is added');
  assert.match(await txt('#share .msg.me'), /Thanks, all sorted/);
  assert.ok(await wait(`/Resolved/.test(document.querySelector('#share .res').textContent)&&getComputedStyle(document.querySelector('#share .res')).opacity>0.9`, 2500), 'entry marked resolved');
  assert.match(await txt('#share .audit2'), /resolved by Jordan/i);
  await ev(`document.querySelector('#shThanks').click()`); await sleep(300);
  assert.equal(await ev(`document.querySelectorAll('#share .msg.me').length`), 1);
  assert.equal(await vis('#share .quick'), false, 'quick reply goes away');
});

test('accountant: replay runs the story again', { skip }, async () => {
  await ev(`document.querySelector('#shReplay').click()`); await sleep(250);
  assert.match(await txt('#share .cat'), /Needs a category/, 'back to the start');
  assert.equal(await vis('#share .res'), false);
  assert.ok(await wait(`/Sundry Expenses/.test(document.querySelector('#share .cat').textContent)`, 8000), 'plays to the end again');
});

test('accountant: switching to the accountant view changes who is here', { skip }, async () => {
  await ev(`document.querySelector('#share [data-role="acct"]').click()`); await sleep(300);
  assert.match(await txt('#share .pres'), /Jordan is here/);
  assert.equal(await vis('#share .quick'), false, 'the owner reply button is not offered to the accountant');
  await ev(`document.querySelector('#share [data-role="owner"]').click()`); await sleep(300);
  assert.match(await txt('#share .pres'), /Your accountant is here/);
});

test('accountant: the photo and card move with the scroll', { skip }, async () => {
  const read = () => ev(`(()=>{const i=document.querySelector('#share').closest('.fart').querySelector('img.bg');return{s:parseFloat(getComputedStyle(i).scale)||1,t:getComputedStyle(document.querySelector('#share')).translate}})()`);
  await ev(`(()=>{const e=document.querySelector('#share').closest('.fart');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.7)})()`); await sleep(400);
  const a = await read();
  await ev(`(()=>{const e=document.querySelector('#share').closest('.fart');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.05)})()`); await sleep(400);
  const b = await read();
  assert.ok(Math.abs(a.s - b.s) > 0.02, `photo zoom changes (${a.s} → ${b.s})`);
  assert.notEqual(a.t, b.t, 'card drifts');
});

test('accountant on a phone: the card stays inside the photo', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(500); await go(); await sleep(6500);
  const r = await ev(`(()=>{const f=document.querySelector('#share').closest('.fart').getBoundingClientRect(),c=document.querySelector('#share').getBoundingClientRect();return{in:c.left>=f.left-1&&c.right<=f.right+1&&c.top>=f.top-1&&c.bottom<=f.bottom+1,over:document.documentElement.scrollWidth>innerWidth}})()`);
  assert.ok(r.in, 'card fits inside the photo');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
});

test('accountant with reduced motion: the finished conversation shows straight away', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await ev('scrollTo(0,0)'); await send('Page.reload'); await sleep(2000);
  // the page can take a moment longer to start when the machine is busy
  for (let i = 0; i < 40 && !/Sundry Expenses/.test(await txt('#share .cat')); i++) await sleep(100);
  assert.match(await txt('#share .cat'), /Sundry Expenses/);
  assert.equal(await lit(), 3);
  assert.ok(await ev(`document.querySelector('#share .audit').classList.contains('in')`));
  await send('Emulation.setEmulatedMedia', { features: [] });
});
