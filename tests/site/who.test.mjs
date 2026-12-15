// Who it is for section check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/who.test.mjs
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
  const port = 11100 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/who-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

const go = async () => { await ev(`document.querySelector('#who .who-grid').scrollIntoView({block:'center'})`); await sleep(1500); };
const opUntil = async (sel, ok, ms = 3000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await op(sel); if (ok(v)) return v; await sleep(100); } return v; };
const op = (sel) => ev(`+getComputedStyle(document.querySelector(${JSON.stringify(sel)})).opacity`);

test('who: cards sit on a rounded tinted stage with a moving people-network background', { skip }, async () => {
  const s = await ev(`(()=>{const st=document.querySelector('#who .who-stage');if(!st)return null;const c=getComputedStyle(st),d=st.querySelector('.deco');
    return{r:parseFloat(c.borderTopLeftRadius),bg:c.backgroundImage+' '+c.backgroundColor,deco:!!d&&d.getAttribute('aria-hidden')==='true'&&getComputedStyle(d).pointerEvents==='none',net:!!st.querySelector('.deco .m-net')}})()`);
  assert.ok(s, 'a .who-stage panel');
  assert.ok(s.r >= 24, 'rounded corners');
  assert.match(s.bg, /gradient/, 'tinted, not plain white');
  assert.ok(s.deco && s.net, 'network motif, hidden from screen readers, not clickable');
});

test('who: each card shows a product chip, its price and what you get', { skip }, async () => {
  const cards = await ev(`[...document.querySelectorAll('#who .who-card')].map(c=>({chip:!!c.querySelector('.ph .wchip'),price:(c.querySelector('.wprice')||{}).textContent||'',ticks:c.querySelectorAll('.wticks li').length,key:c.dataset.who}))`);
  assert.equal(cards.length, 3);
  assert.deepEqual(cards.map((c) => c.key), ['ltd', 'sole', 'firm']);
  for (const c of cards) { assert.ok(c.chip, `${c.key}: chip`); assert.ok(c.ticks >= 3, `${c.key}: 3 ticks`); }
  assert.match(cards[0].price, /£19 \+ VAT a month/);
  assert.match(cards[1].price, /£19 \+ VAT a month/);
  assert.match(cards[2].price, /Free/);
});

test('who: "Show me" picks a card and dims the others', { skip }, async () => {
  await go();
  const btns = await ev(`[...document.querySelectorAll('#whoPick button')].map(b=>[b.dataset.who,b.getAttribute('aria-pressed')])`);
  assert.deepEqual(btns, [['all', 'true'], ['ltd', 'false'], ['sole', 'false'], ['firm', 'false']]);
  await ev(`document.querySelector('#whoPick [data-who="sole"]').click()`); await sleep(700);
  assert.equal(await ev(`document.querySelector('#who .who-grid').dataset.pick`), 'sole');
  assert.equal(await ev(`document.querySelector('#whoPick [data-who="sole"]').getAttribute('aria-pressed')`), 'true');
  assert.ok(await op('#who .who-card[data-who="ltd"]') < 0.8, 'other cards dim');
  assert.ok(await op('#who .who-card[data-who="sole"]') > 0.99, 'picked card stays bright');
  assert.ok(await ev(`getComputedStyle(document.querySelector('#who .who-card[data-who="sole"] .wticks')).getPropertyValue('opacity')`) > 0.99, 'picked card shows what you get');
  await ev(`document.querySelector('#whoPick [data-who="all"]').click()`); await sleep(700);
  assert.ok(await op('#who .who-card[data-who="ltd"]') > 0.99, 'All brings every card back');
});

test('who: hovering or tabbing to a card opens its list', { skip }, async () => {
  await go();
  assert.ok(await op('#who .who-card[data-who="firm"] .wticks') < 0.1, 'closed at rest on desktop');
  const c = await ev(`(()=>{const b=document.querySelector('#who .who-card[data-who="firm"]').getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/3]})()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: c[0], y: c[1] }); await sleep(700);
  assert.ok(await opUntil('#who .who-card[data-who="firm"] .wticks', (v) => v > 0.99) > 0.99, 'opens on hover');
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 }); await sleep(700);
  await ev(`document.querySelector('#who .who-card[data-who="ltd"]').focus()`); await sleep(700);
  assert.ok(await opUntil('#who .who-card[data-who="ltd"] .wticks', (v) => v > 0.99) > 0.99, 'opens on keyboard focus');
});

test('who on a phone: lists always open, nothing spills sideways', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(600); await go();
  assert.ok(await op('#who .who-card[data-who="sole"] .wticks') > 0.99);
  const over = await ev(`[...document.querySelectorAll('#who *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1&&!e.closest('.deco')).length`);
  assert.equal(over, 0);
});
