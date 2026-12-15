// Making Tax Digital section check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/mtd.test.mjs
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
  const port = 12900 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/mtd-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

const go = async (sel = '#vat') => { await ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight/2+e.offsetHeight/2)})()`); await sleep(300); };
const wait = async (expr, ms = 8000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const track = () => ev(`[...document.querySelectorAll('.vat-track li')].map(l=>l.classList.contains('done')?'done':l.classList.contains('now')?'now':'wait')`);
const ops = () => ev(`[...document.querySelectorAll('#vat .vrow')].map(r=>r.dataset.op||'')`);
const hover = (box) => ev(`document.querySelector('#vat .vrow[data-box="${box}"]').dispatchEvent(new MouseEvent('mouseenter'))`);
const unhover = (box) => ev(`document.querySelector('#vat .vrow[data-box="${box}"]').dispatchEvent(new MouseEvent('mouseleave'))`);

test('MTD: the three steps play in order when the return comes into view', { skip }, async () => {
  assert.deepEqual(await track(), ['wait', 'wait', 'wait'], 'nothing done before it is seen');
  await go();
  assert.ok(await wait(`document.querySelector('.vat-track li').classList.contains('done')`, 2500), 'records step ticks first');
  assert.ok(await wait(`document.querySelectorAll('#vat .vrow.in').length===7`, 4000), 'all seven boxes fill in');
  assert.ok(await wait(`(()=>{const l=document.querySelectorAll('.vat-track li');return l[1].classList.contains('done')&&l[2].classList.contains('now')})()`, 4000), 'then the return is worked out and it is your turn');
  assert.match(await txt('#vat .vrow[data-box="5"] .v'), /£39\.19/);
  const d = await ev(`[...document.querySelectorAll('#vat .vrow')].map(r=>parseFloat(r.style.getPropertyValue('--i')))`);
  assert.ok(d[6] > d[0], 'rows arrive one after another');
});

test('MTD: hovering a total shows the boxes it is made from', { skip }, async () => {
  await hover(5);
  assert.deepEqual(await ops(), ['', '', '+', '−', '', '', ''], 'Box 5 = Box 3 − Box 4');
  await unhover(5); await hover(3);
  assert.deepEqual(await ops(), ['+', '+', '', '', '', '', ''], 'Box 3 = Box 1 + Box 2');
  await unhover(3);
  assert.deepEqual(await ops(), ['', '', '', '', '', '', '']);
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await ev(`document.querySelector('#vat .vrow[data-box="5"] button').focus()`);
  assert.equal((await ops())[3], '−', 'works from the keyboard too');
  await ev(`document.activeElement.blur()`);
});

test('MTD: you confirm, submit, and the return is sent', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('#vatSubmit').disabled`), true, 'needs the declaration first');
  await ev(`document.querySelector('#vatAgree').click()`);
  assert.equal(await ev(`document.querySelector('#vatSubmit').disabled`), false);
  await ev(`document.querySelector('#vatSubmit').click()`);
  assert.equal(await ev(`document.querySelector('#vat').dataset.sub`), 'sending');
  assert.ok(await wait(`document.querySelector('#vat').dataset.sub==='sent'`, 4000), 'sent');
  assert.match(await txt('#vat .vat-pill'), /Submitted/);
  assert.match(await txt('#vat .vat-f'), /Sent to HMRC/);
  assert.deepEqual(await track(), ['done', 'done', 'done']);
  await ev(`document.querySelector('#vatAgain').click()`); await sleep(300);
  assert.equal(await ev(`document.querySelector('#vat').dataset.sub`), 'ready');
  assert.equal(await ev(`document.querySelector('#vatAgree').checked`), false);
  assert.match(await txt('#vat .vat-pill'), /£39\.19 to pay HMRC/);
});

test('MTD: the due card shows the quarter on a timeline and moves when you switch', { skip }, async () => {
  await go('.due');
  const a = await ev(`({w:document.querySelector('#dtlFill').style.width,end:document.querySelector('#dtlEnd').style.left})`);
  assert.ok(parseFloat(a.w) >= 0 && parseFloat(a.w) <= 100 && a.end, 'fill and quarter-end marker placed');
  await ev(`document.querySelector('#seg button[data-s="jan"]').click()`); await sleep(900);
  const b = await ev(`({w:document.querySelector('#dtlFill').style.width,end:document.querySelector('#dtlEnd').style.left})`);
  assert.notDeepEqual(a, b, 'timeline moves');
  const want = await ev(`(()=>{const L=KowntLogic,d=L.nextVatDue(new Date(),'jan'),n=L.daysUntil(new Date(),d.due);return n===0?'Due today':n===1?'1 day':n+' days'})()`);
  assert.equal(await txt('#dueDays'), want, 'day count lands on the right number');
  assert.match(await txt('#dtlDue'), /Due/);
  await ev(`document.querySelector('#seg button[data-s="mar"]').click()`); await sleep(900);
});

test('MTD: the background calendar fills in as you scroll', { skip }, async () => {
  const lit = () => ev(`document.querySelectorAll('#mtd .m-calendar rect.lit').length`);
  await ev(`(()=>{const e=document.querySelector('#mtd');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.9)})()`); await sleep(300);
  const a = await lit();
  await ev(`(()=>{const e=document.querySelector('#mtd');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*0.1)})()`); await sleep(300);
  const b = await lit();
  assert.ok(b > a, `more days filled further down (${a} → ${b})`);
});

test('MTD on a phone: nothing spills sideways and the submit button fits', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(500); await go();
  const r = await ev(`(()=>{const v=document.querySelector('#vat').getBoundingClientRect(),b=document.querySelector('#vatSubmit').getBoundingClientRect();return{inside:b.left>=v.left&&b.right<=v.right,over:[...document.querySelectorAll('#mtd .mtd-art *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('.deco')).length}})()`);
  assert.ok(r.inside); assert.equal(r.over, 0);
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
});

test('MTD with reduced motion: the finished state shows straight away', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await ev('scrollTo(0,0)'); await send('Page.reload'); await sleep(2000);
  assert.deepEqual(await track(), ['done', 'done', 'now']);
  assert.equal(await ev(`document.querySelectorAll('#vat .vrow.in').length`), 7);
  assert.match(await txt('#vat .vrow[data-box="5"] .v'), /£39\.19/);
  await send('Emulation.setEmulatedMedia', { features: [] });
});
