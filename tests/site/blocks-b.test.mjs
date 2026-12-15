// Group B blocks on /design/blocks (15 Dec 2026): ScrollStory and ReceiptSnap. Run: npm run build, then node --test tests/site/blocks-b.test.mjs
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
const GAL = ROOT + '/design/blocks';
const story = (k) => `document.querySelectorAll('.bk-story')[${k}]`;
const onStep = (k) => ev(`[...${story(k)}.querySelectorAll('.bk-steps > li')].findIndex(l=>l.dataset.on==='true')`);
const pinY = (k, f) => ev(`(()=>{const p=${story(k)}.querySelector('.bk-pin');const top=p.getBoundingClientRect().top+scrollY;return Math.round(top+(p.offsetHeight-innerHeight)*${f})})()`);

test('ScrollStory: two on one page, each with its steps and screens', { skip }, async () => {
  errors.length = 0;
  await go(GAL);
  assert.ok(await ev(`document.querySelectorAll('.bk-story').length`) >= 2, 'two stories');
  assert.ok(await ev(`!!${story(0)}.querySelector('.laptop')`), 'laptop frame');
  assert.ok(await ev(`!!${story(1)}.querySelector('.iphone')`), 'phone frame');
  assert.equal(await ev(`${story(0)}.querySelectorAll('.bk-steps > li').length`), await ev(`${story(0)}.querySelectorAll('.bk-screens > img').length`));
});

test('ScrollStory: the step and screen follow the scroll', { skip }, async () => {
  await ev(`window.scrollTo(0, ${await pinY(0, 0.05)})`);
  assert.ok(await wait(`${story(0)}.querySelector('.bk-steps > li[data-on="true"]')===${story(0)}.querySelector('.bk-steps > li')`), 'first step at the start');
  await ev(`window.scrollTo(0, ${await pinY(0, 0.9)})`);
  assert.ok(await wait(`[...${story(0)}.querySelectorAll('.bk-steps > li')].pop().dataset.on==='true'`), 'last step near the end');
  const n = await ev(`${story(0)}.querySelectorAll('.bk-steps > li').length`);
  assert.equal(await ev(`[...${story(0)}.querySelectorAll('.bk-screens > img')].findIndex(i=>i.dataset.on==='true')`), n - 1, 'its screen shows');
  assert.equal(await onStep(1), 0, 'the other story is untouched');
});

test('ScrollStory: clicking a step jumps to it; arrow keys move between steps', { skip }, async () => {
  await ev(`${story(1)}.scrollIntoView()`);
  await ev(`${story(1)}.querySelectorAll('.bk-steps button')[1].click()`);
  assert.ok(await wait(`[...${story(1)}.querySelectorAll('.bk-steps > li')][1].dataset.on==='true'`, 5000), 'step 2 after click');
  await ev(`${story(1)}.querySelectorAll('.bk-steps button')[1].focus()`);
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  assert.ok(await wait(`document.activeElement===${story(1)}.querySelectorAll('.bk-steps button')[2]`), 'focus moved down');
  assert.ok(await wait(`[...${story(1)}.querySelectorAll('.bk-steps > li')][2].dataset.on==='true'`, 5000), 'and the story followed');
});

test('ReceiptSnap: runs snap → read → match when seen, buttons and replay work', { skip }, async () => {
  const snap = `document.querySelector('.bk-snap .snap')`;
  await ev(`document.querySelector('.bk-snap').scrollIntoView({block:'center'})`);
  assert.ok(await wait(`${snap}.dataset.step==='3'`, 9000), 'reaches match');
  assert.match(await ev(`document.querySelector('.bk-snap').textContent`), /Demo/);
  await ev(`document.querySelector('.bk-snap .snap-steps button[data-step="2"]').click()`);
  assert.equal(await ev(`${snap}.dataset.step`), '2');
  assert.equal(await ev(`document.querySelector('.bk-snap .snap-steps button[data-step="2"]').getAttribute('aria-pressed')`), 'true');
  await ev(`document.querySelector('.bk-snap .snap-replay').click()`);
  assert.equal(await ev(`${snap}.dataset.step`), '1', 'replay starts over');
  assert.ok(await wait(`${snap}.dataset.step==='3'`, 9000), 'and plays to the end');
  assert.deepEqual(errors, [], 'no script errors');
});

test('Phones: stories pin like desktop (stacked list kept for reduced motion), nothing is too wide', { skip }, async () => {
  await go(GAL, 390, 844, true);
  assert.notEqual(await ev(`getComputedStyle(${story(0)}.querySelector('.bk-pin')).display`), 'none', 'pinned story shown');
  assert.equal(await ev(`getComputedStyle(${story(0)}.querySelector('.bk-mobile')).display`), 'none', 'stacked list hidden');
  assert.equal(await ev(`${story(0)}.querySelectorAll('.bk-mobile figure').length`), await ev(`${story(0)}.querySelectorAll('.bk-steps > li').length`), 'stacked list still built for reduced motion');
  assert.equal(await ev(`document.documentElement.scrollWidth <= innerWidth + 1`), true, `scrollWidth ${await ev('document.documentElement.scrollWidth')}`);
});

test('Reduced motion: stacked stories and the receipt already matched', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await go(GAL);
  assert.equal(await ev(`getComputedStyle(${story(0)}.querySelector('.bk-pin')).display`), 'none');
  assert.equal(await ev(`document.querySelector('.bk-snap .snap').dataset.step`), '3');
  await send('Emulation.setEmulatedMedia', { features: [] });
});
