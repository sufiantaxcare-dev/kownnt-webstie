// The shared motion layer for inner pages (14 Dec 2026). Run: npm run build, then node --test tests/site/motion.test.mjs
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';


let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 15200 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/site-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
  ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') errors.push(d.params.args.map((a) => a.value ?? a.description).join(' '));
  };
  send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 4000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const go = async (url, w = W, h = H, mobile = false) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile }); await send('Page.navigate', { url }); await sleep(2200); };


const ROOT = PAGE.replace(/\/$/, '');

// The shared motion layer (docs/PAGES_DESIGN_PLAN.md §2), checked on the pricing page.
test('Motion: hero has its motif drawings, which run only while on screen', { skip }, async () => {
  await go(ROOT + '/pricing');
  assert.ok(await ev(`document.querySelectorAll('.pg-hero .deco .pm').length`) >= 1, 'hero motif present');
  assert.ok(await wait(`document.querySelector('.pg-hero .deco').classList.contains('run')`), 'runs on screen');
  await ev(`window.scrollTo(0, document.documentElement.scrollHeight)`);
  assert.ok(await wait(`!document.querySelector('.pg-hero .deco').classList.contains('run')`), 'pauses off screen');
});

test('Motion: the hero heading rises word by word and keeps its words for screen readers', { skip }, async () => {
  await go(ROOT + '/pricing');
  assert.ok(await ev(`document.querySelectorAll('h1 .wi').length`) >= 4, 'words wrapped');
  assert.ok(await wait(`document.querySelector('h1').classList.contains('in')`), 'rises');
  assert.equal(await ev(`document.querySelector('h1').textContent.replace(/\\s+/g,' ').trim()`), 'One simple price. Every feature.');
});

test('Motion: a real figure counts up and ends on its true value', { skip }, async () => {
  await go(ROOT + '/pricing');
  const el = `document.querySelector('[data-count]')`;
  assert.ok(await ev(`!!${el}`), 'a counter exists');
  const final = await ev(`${el}.getAttribute('data-count')`);
  assert.ok(await wait(`${el}.textContent === ${el}.getAttribute('data-count')`, 5000), 'ends on the real value');
  assert.equal(final, '30', 'the real trial length (the £19 now counts inside the plan cards, tested in pricing-page)');
});

test('Motion: with reduced motion everything shows at once and drawings stay still', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await go(ROOT + '/pricing');
  assert.equal(await ev(`document.querySelectorAll('.js [data-rv]:not(.in)').length`), 0, 'nothing hidden');
  assert.equal(await ev(`[...document.querySelectorAll('.deco .pm')].filter(e=>getComputedStyle(e).animationName!=='none').length`), 0, 'no floating');
  await send('Emulation.setEmulatedMedia', { features: [] });
});
