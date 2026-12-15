// Phones get the same pinned scroll as desktop (15 Dec 2026): the home app band and the NavyBand block.
// Run: npm run build, then node --test tests/site/app-mobile.test.mjs
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/');
const W = 390, H = 844;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 13100 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/appm-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
  ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: true });
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const ROOT = PAGE.replace(/\/$/, '');
const VH = H;
const atPin = async (sel, i, f, n = 4) => { await ev(`(()=>{const p=document.querySelector('${sel}'),top=p.getBoundingClientRect().top+scrollY,run=p.offsetHeight-innerHeight;scrollTo(0,top+run*((${i}+${f})/${n}))})()`); await sleep(900); };
const inView = (sel) => ev(`(()=>{const e=document.querySelector('${sel}');if(!e)return 'missing';const r=e.getBoundingClientRect();return r.height>0&&r.top>=50&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1})()`);
const uncovered = (sel) => ev(`(()=>{const e=document.querySelector('${sel}');const r=e.getBoundingClientRect();const x=r.left+Math.min(40,r.width/2),y=r.top+6;const h=document.elementFromPoint(x,y);return !!h&&(e===h||e.contains(h))})()`);
const spill = (sel) => ev(`[...document.querySelectorAll('${sel} *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!e.closest('.deco,[data-clip],.app-swipe')}).slice(0,4).map(e=>e.tagName+'.'+e.className)`);

test('home app band on a phone: pinned like desktop, not a swipe row', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('#appPin').offsetParent!==null`), true, 'pinned band shown');
  assert.equal(await ev(`getComputedStyle(document.querySelector('.app-swipe')).display`), 'none', 'swipe row hidden');
  assert.ok(await ev(`document.querySelector('#appPin').offsetHeight`) > VH * 2.5, 'tall pinned area');
});

test('home app band on a phone: phone, heading and the current step stay on screen as you scroll', { skip }, async () => {
  for (const i of [0, 1, 2, 3]) {
    await atPin('#appPin', i, 0.5);
    assert.equal(await ev(`document.querySelector('#appSteps li[data-on="true"]')?.dataset.i`), String(i), `step ${i} is on`);
    assert.equal(await inView('.app-stage>.iphone'), true, `phone fully on screen at step ${i}`);
    assert.equal(await inView('#h-app'), true, `heading on screen at step ${i}`);
    assert.equal(await uncovered('#h-app'), true, `heading not hidden under the header at step ${i}`);
    assert.equal(await inView(`#appSteps li[data-i="${i}"]`), true, `step ${i} text on screen`);
    const others = await ev(`[...document.querySelectorAll('#appSteps li:not([data-on="true"])')].filter(l=>+getComputedStyle(l).opacity>0.05&&l.getBoundingClientRect().height>0).length`);
    assert.equal(others, 0, 'only the current step shows');
    const pos = await ev(`(()=>{const s=document.querySelector('#appStack').getBoundingClientRect();const b=document.querySelectorAll('#appStack img')[${i}].getBoundingClientRect();return Math.abs((b.left+b.width/2)-(s.left+s.width/2))/s.width})()`);
    assert.ok(pos < 0.05, `screen ${i} in the phone (${pos})`);
  }
  assert.deepEqual(await spill('#app'), []);
});

test('NavyBand on a phone (/product): pinned, the screen changes as you scroll', { skip }, async () => {
  await send('Page.navigate', { url: ROOT + '/product' }); await sleep(2500);
  const n = await ev(`document.querySelectorAll('[data-block="navy-band"] .bk-band-steps li').length`);
  assert.ok(n >= 3);
  assert.ok(await ev(`document.querySelector('[data-block="navy-band"] .bk-band-pin').offsetHeight`) > VH * 2, 'tall pinned area');
  for (let i = 0; i < n; i++) {
    await atPin('[data-block="navy-band"] .bk-band-pin', i, 0.5, n);
    const on = await ev(`[...document.querySelectorAll('[data-block="navy-band"] .bk-band-steps li')].findIndex(l=>l.dataset.on==='true')`);
    assert.equal(on, i, `step ${i} on`);
    assert.equal(await inView('[data-block="navy-band"] .bk-band-phone .iphone'), true, `phone on screen at step ${i}`);
    assert.equal(await inView('[data-block="navy-band"] .bk-band-title'), true, `title on screen at step ${i}`);
    assert.equal(await uncovered('[data-block="navy-band"] .bk-band-title'), true, `title not hidden under the header or jump bar at step ${i}`);
    assert.equal(await inView('[data-block="navy-band"] .bk-band-steps li[data-on="true"]'), true, 'current step on screen');
  }
  assert.deepEqual(await spill('[data-block="navy-band"]'), []);
});

test('reduced motion on a phone: home band falls back to the swipe row', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
  assert.equal(await ev(`document.querySelector('#appPin').offsetParent===null`), true, 'no pinning');
  assert.notEqual(await ev(`getComputedStyle(document.querySelector('.app-swipe')).display`), 'none', 'swipe row shown');
  await send('Emulation.setEmulatedMedia', { features: [] });
});
