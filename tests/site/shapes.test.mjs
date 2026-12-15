// Background shapes and motion check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/shapes.test.mjs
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

// sections that get a shape layer, and which of them must move
const DECO = ['#hero', '#product', '#app', '#mtd', '#security', '#pricing', '#start'];
const MOVING = ['#hero', '#product', '#app', '#start'];

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 9600 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/shapes-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

// names of running animations inside a section's shape layer
const anims = (sel) => ev(`[...document.querySelectorAll(${JSON.stringify(sel + ' .deco, ' + sel + ' .deco *')})].map(e=>getComputedStyle(e)).filter(c=>c.animationName!=='none').map(c=>c.animationPlayState)`);

test('planned sections and every feature panel have a shape layer hidden from screen readers', { skip }, async () => {
  const bad = await ev(`(()=>{const out=[];
    ${JSON.stringify(DECO)}.forEach(s=>{const d=document.querySelector(s+' .deco');if(!d)out.push(s+': no .deco');else{if(d.getAttribute('aria-hidden')!=='true')out.push(s+': not aria-hidden');if(getComputedStyle(d).pointerEvents!=='none')out.push(s+': clickable')}});
    document.querySelectorAll('#features .fart').forEach((f,i)=>{if(!f.querySelector('.shape'))out.push('feature panel '+(i+1)+': no .shape')});
    return out})()`);
  assert.deepEqual(bad, []);
});

// bookkeeping motifs, one idea per section (user asked for industry-relevant backgrounds)
const MOTIFS = [
  ['#hero', '.m-receipt', 'a receipt'], ['#hero', '.m-coin', 'a £ coin'],
  ['#product', '.m-ledger', 'ledger paper'],
  ['#features .frow:nth-of-type(1) .fart', '.m-receipt', 'a receipt behind the receipts picture'],
  ['#features .frow:nth-of-type(2) .fart', '.m-chart', 'a chart behind Ask your books'],
  ['#features .frow:nth-of-type(3) .fart', '.m-tick', 'a sign-off tick behind Your accountant'],
  ['#app', '.m-figures', 'columns of figures'],
  ['#mtd', '.m-calendar', 'a calendar'],
  ['#security', '.m-lock', 'a padlock'],
  ['#pricing', '.m-coin', 'a £ coin'],
  ['#start', '.m-chart', 'a rising profit chart'],
];

test('each section uses a bookkeeping motif', { skip }, async () => {
  const missing = [];
  for (const [sec, m, name] of MOTIFS) if (!(await ev(`!!document.querySelector(${JSON.stringify(sec.split(',').map((x) => x.trim() + ' ' + m).join(','))})`))) missing.push(`${sec}: ${name}`);
  assert.deepEqual(missing, []);
});

test('the columns of figures move upward like a ledger', { skip }, async () => {
  assert.ok(await ev(`[...document.querySelectorAll('#app .m-figures, #app .m-figures *')].some(e=>getComputedStyle(e).animationName!=='none')`));
});

test('shapes sit behind the content', { skip }, async () => {
  const hit = await ev(`(()=>{const h=document.querySelector('#h-hero').getBoundingClientRect();const e=document.elementFromPoint(h.left+h.width/2,h.top+h.height/2);return !!e.closest('#h-hero')})()`);
  assert.equal(hit, true, 'the hero headline is on top');
  const close = await ev(`(()=>{const t=document.querySelector('#h-close');t.scrollIntoView({block:'center'});const h=t.getBoundingClientRect();const e=document.elementFromPoint(h.left+20,h.top+h.height/2);return !!(e&&e.closest('#h-close'))})()`);
  assert.equal(close, true, 'the closing headline is on top');
  await ev('scrollTo(0,0)'); await sleep(600);
});

test('shapes move in view and pause off screen', { skip }, async () => {
  for (const s of MOVING) assert.ok((await anims(s)).length > 0, `${s} has animated shapes`);
  await ev('scrollTo(0,0)'); await sleep(800);
  assert.ok((await anims('#hero')).every((p) => p === 'running'), 'hero shapes run at the top');
  assert.ok((await anims('#start')).every((p) => p === 'paused'), 'closing band shapes are paused while off screen');
  await ev(`document.querySelector('#start').scrollIntoView()`); await sleep(900);
  assert.ok((await anims('#start')).every((p) => p === 'running'), 'closing band shapes run once in view');
  await ev('scrollTo(0,0)'); await sleep(600);
});

test('no sideways scroll at desktop width', { skip }, async () => {
  assert.equal(await ev('document.documentElement.scrollWidth<=innerWidth'), true);
});

test('with reduce motion on, shapes show but nothing moves', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.reload'); await sleep(2500);
  const moving = await ev(`[...document.querySelectorAll('.deco, .deco *, .shape')].filter(e=>{const c=getComputedStyle(e);return c.animationName!=='none'&&c.animationPlayState==='running'}).length`);
  assert.equal(moving, 0);
  assert.ok(await ev(`document.querySelectorAll('.deco').length`) >= 7, 'shape layers still present');
});
