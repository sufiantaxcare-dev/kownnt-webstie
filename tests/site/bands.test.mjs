// Page background plan check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome and checks
// every section's background against the approved map. Run: node --test docs/prototype-v2/bands.test.mjs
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

const PAPER = 'rgb(255, 255, 255)', WHITE = 'rgb(255, 255, 255)', MIST = 'rgb(236, 241, 248)';
const NAVY = 'rgb(10, 18, 38)', DEEP = 'rgb(7, 13, 28)', WARM = 'rgb(242, 242, 238)';

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 9600 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/bands-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

// the colour a section actually shows: its own background, else the nearest parent's
const effective = (sel) => ev(`(()=>{let e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'missing';while(e){const c=getComputedStyle(e).backgroundColor;if(c!=='rgba(0, 0, 0, 0)')return c;e=e.parentElement}return 'none'})()`);
const image = (sel) => ev(`getComputedStyle(document.querySelector(${JSON.stringify(sel)})).backgroundImage`);

const MAP = [
  ['#hero', PAPER, 'hero (Studio)'],
  ['.proof', WHITE, 'proof strip'],
  ['#product', MIST, 'product tour'],
  ['#features', PAPER, 'feature rows'],
  ['#app', NAVY, 'mobile app'],
  ['#mtd', PAPER, 'MTD deadline'],
  ['#who', PAPER, "who it's for"],
  ['#security', MIST, 'security'],
  ['#pricing', PAPER, 'pricing'],
  ['#faq', PAPER, 'FAQ'],
  ['#start', NAVY, 'closing band'],
  ['.foot', MIST, 'footer'], // 18 Dec 2026: the owner asked for a light footer (was DEEP navy)
];

test('each section has the background from the plan', { skip: !CHROME && 'Chrome not found' }, async () => {
  const wrong = [];
  for (const [sel, want, name] of MAP) { const got = await effective(sel); if (got !== want) wrong.push(`${name}: ${got}, want ${want}`); }
  assert.deepEqual(wrong, []);
});

test('blue glow at the top of the hero and the closing band only', { skip: !CHROME && 'Chrome not found' }, async () => {
  assert.match(await image('#hero'), /radial-gradient/);
  assert.match(await image('#start'), /radial-gradient/);
  const others = await ev(`[...document.querySelectorAll('main > section, .foot')].filter(s=>!['hero','start'].includes(s.id)&&/radial-gradient/.test(getComputedStyle(s).backgroundImage)).map(s=>s.id||s.className)`);
  assert.deepEqual(others, []);
});

test('feature pictures sit on rounded mist panels', { skip: !CHROME && 'Chrome not found' }, async () => {
  const panels = await ev(`[...document.querySelectorAll('#features .fart')].map(e=>{const c=getComputedStyle(e);return c.backgroundColor+' '+parseFloat(c.borderTopLeftRadius)})`);
  assert.ok(panels.length >= 3, 'at least three feature panels');
  for (const p of panels) { const [col, r] = [p.slice(0, p.lastIndexOf(' ')), +p.slice(p.lastIndexOf(' ') + 1)]; assert.equal(col, MIST); assert.ok(r >= 24, `radius ${r} >= 24`); }
});

test('the warm grey is gone', { skip: !CHROME && 'Chrome not found' }, async () => {
  const hits = await ev(`[...document.querySelectorAll('*')].filter(e=>{const c=getComputedStyle(e);return c.backgroundColor===${JSON.stringify(WARM)}||c.borderTopColor===${JSON.stringify(WARM)}}).length`);
  assert.equal(hits, 0);
});

test('text on mist bands keeps at least 4.5:1 contrast', { skip: !CHROME && 'Chrome not found' }, async () => {
  const low = await ev(`(()=>{
    const lum=s=>{const v=s.match(/[\\d.]+/g).slice(0,3).map(n=>{n/=255;return n<=.03928?n/12.92:Math.pow((n+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
    const bgOf=e=>{while(e){const c=getComputedStyle(e).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&!/, 0\\)$/.test(c))return c;e=e.parentElement}return 'rgb(255, 255, 255)'};
    const out=[];
    document.querySelectorAll('#product *, #security *').forEach(e=>{
      if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
      const r=e.getBoundingClientRect();if(!r.width)return;
      const bg=bgOf(e);if(bg!==${JSON.stringify(MIST)})return;
      const a=lum(getComputedStyle(e).color),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      if(ratio<4.5)out.push(e.tagName+' '+ratio.toFixed(2)+' '+e.textContent.trim().slice(0,30));
    });return out})()`);
  assert.deepEqual(low, []);
});

test('the pinned app band is about three screens, not four', { skip: !CHROME && 'Chrome not found' }, async () => {
  const screens = await ev(`document.querySelector('#appPin').getBoundingClientRect().height/innerHeight`);
  assert.ok(screens <= 3.4, `app pin is ${screens.toFixed(2)} screens`);
});
