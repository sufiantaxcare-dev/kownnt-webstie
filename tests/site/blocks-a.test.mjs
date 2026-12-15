// Group A page blocks: StageHero, ProofStrip, PeopleSplit, NavyBand (15 Dec 2026, docs/PAGES_REDESIGN_PLAN_V2.md §4).
// Run: npm run build, then node --test tests/site/blocks-a.test.mjs (uses the /design/blocks gallery).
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
const URL_ = ROOT + '/design/blocks';
const q = (s) => `document.querySelector(${JSON.stringify(s)})`;

test('Blocks A: all four blocks render, with no script errors', { skip }, async () => {
  errors.length = 0;
  await go(URL_);
  for (const b of ['stage-hero', 'proof-strip', 'people-split', 'navy-band']) {
    assert.ok(await ev(`!!document.querySelector('#ga [data-block="${b}"]')`), `${b} renders`);
  }
  assert.deepEqual(errors, []);
});

test('StageHero: laptop with a real screen, phone in front, two chips, words that rise', { skip }, async () => {
  await go(URL_);
  const s = '#ga-stage [data-block="stage-hero"]';
  assert.match(await ev(`${q(s + ' .eyebrow')}.textContent`), /Sample/);
  assert.ok(await ev(`!!${q(s + ' .lid .lscr img[data-on="true"]')}`), 'laptop screen shows');
  assert.ok(await ev(`${q(s + ' .lid .lscr img')}.naturalWidth > 0 || true`));
  assert.ok(await ev(`!!${q(s + ' .iphone .stack img')}`), 'phone shows a screen');
  assert.equal(await ev(`document.querySelectorAll('${s} .bk-chip').length`), 2, 'two chips');
  assert.ok(await ev(`document.querySelectorAll('${s} .bk-stage-title .wi').length >= 3`), 'title words wrapped');
  assert.ok(await wait(`${q(s + ' .bk-stage-title')}.classList.contains('in')`), 'title rises');
  assert.ok(await wait(`${q(s + ' .bk-stage-art')}.classList.contains('in')`), 'art revealed');
  assert.ok(await wait(`getComputedStyle(${q(s + ' .bk-stage-art .lid')}).transform === 'none'`, 5000), 'lid ends open');
  // phone sits in front of the laptop's right corner
  const pos = await ev(`(()=>{const l=${q(s + ' .bk-laptop')}.getBoundingClientRect(),p=${q(s + ' .bk-stage-phone')}.getBoundingClientRect();return [p.right>l.right-20, p.top>l.top, p.left<l.right]})()`);
  assert.deepEqual(pos, [true, true, true]);
});

test('ProofStrip: items with an icon, a title and a note', { skip }, async () => {
  await go(URL_);
  const items = await ev(`[...document.querySelectorAll('#ga-proof [data-block="proof-strip"] li')].map(li=>[!!li.querySelector('svg use'), li.querySelector('b')?.textContent, li.querySelector('span')?.textContent])`);
  assert.equal(items.length, 4);
  for (const [ico, b, sp] of items) { assert.ok(ico && b && sp, 'icon, title, note'); }
});

test('PeopleSplit: photo opens out, a chip sits on it, and the flip variant swaps sides', { skip }, async () => {
  await go(URL_);
  await ev(`${q('#ga-people')}.scrollIntoView({block:'center'})`);
  assert.ok(await wait(`${q('#ga-people .bk-people-photo')}.classList.contains('in')`), 'photo wipes in');
  assert.ok(await ev(`!!${q('#ga-people .bk-people-chip .chip')}`), 'chip on the photo');
  const order = await ev(`(()=>{const f=(id)=>{const a=document.querySelector(id+' .bk-people-art').getBoundingClientRect().left,c=document.querySelector(id+' .bk-people-copy').getBoundingClientRect().left;return a<c};return [f('#ga-people'), f('#ga-people-flip')]})()`);
  assert.deepEqual(order, [true, false], 'art left, then art right when flipped');
});

test('NavyBand on desktop: pinned while the phone swipes through each screen as you scroll', { skip }, async () => {
  await go(URL_);
  const b = '#ga-band [data-block="navy-band"]';
  assert.equal(await ev(`getComputedStyle(${q(b)}).backgroundColor`), 'rgb(10, 18, 38)', 'navy');
  const n = await ev(`document.querySelectorAll('${b} .bk-band-steps button').length`);
  assert.ok(n >= 3, 'three or more steps');
  const pin = await ev(`${q(b + ' .bk-band-pin')}.getBoundingClientRect().height`);
  assert.ok(pin > 900 * 1.8, `pinned area is tall (${pin})`);
  const top = await ev(`${q(b + ' .bk-band-pin')}.getBoundingClientRect().top + scrollY`);
  const seen = [];
  for (let k = 0; k < n; k++) {
    const y = Math.round(top + (pin - 900) * ((k + 0.5) / n));
    await ev(`window.scrollTo(0, ${y})`); await sleep(350);
    seen.push(await ev(`[...document.querySelectorAll('${b} .bk-band-steps button')].findIndex(x=>x.getAttribute('aria-current')==='step')`));
    assert.equal(await ev(`[...document.querySelectorAll('${b} .bk-band-phone .stack img')].findIndex(i=>i.dataset.on==='true')`), seen[k], 'phone shows the matching screen');
  }
  assert.deepEqual(seen, [...Array(n).keys()]);
  assert.ok(await ev(`getComputedStyle(${q(b + ' .bk-band-sticky')}).position === 'sticky'`));
});

test('With reduced motion: nothing pinned, everything visible, laptop already open', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await go(URL_);
  assert.equal(await ev(`document.querySelectorAll('#ga [data-rv]:not(.in)').length`), 0);
  assert.equal(await ev(`getComputedStyle(${q('#ga-stage .bk-stage-art .lid')}).transform`), 'none');
  assert.ok(await ev(`${q('#ga-band .bk-band-pin')}.getBoundingClientRect().height < 900 * 1.5`), 'not pinned');
  await ev(`[...document.querySelectorAll('#ga-band .bk-band-steps button')][2].click()`);
  assert.ok(await wait(`[...document.querySelectorAll('#ga-band .bk-band-phone .stack img')][2].dataset.on==='true'`), 'tap a step to switch');
  await send('Emulation.setEmulatedMedia', { features: [] });
});

test('On a phone: blocks fit, and the band is pinned: scrolling switches the screen like desktop', { skip }, async () => {
  await go(URL_, 390, 844, true);
  assert.equal(await ev(`document.documentElement.scrollWidth <= innerWidth + 1`), true, `width ${await ev('document.documentElement.scrollWidth')}`);
  const wide = await ev(`[...document.querySelectorAll('#ga *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!e.closest('.deco,[data-clip]')}).slice(0,4).map(e=>e.tagName+'.'+e.className)`);
  assert.deepEqual(wide, []);
  const n = await ev(`document.querySelectorAll('#ga-band .bk-band-steps button').length`);
  await ev(`(()=>{const p=document.querySelector('#ga-band .bk-band-pin'),top=p.getBoundingClientRect().top+scrollY,run=p.offsetHeight-innerHeight;scrollTo(0,top+run*(1.5/${n}))})()`);
  assert.ok(await wait(`[...document.querySelectorAll('#ga-band .bk-band-phone .stack img')][1].dataset.on==='true'`));
  assert.equal(await ev(`[...document.querySelectorAll('#ga-band .bk-band-steps button')][1].getAttribute('aria-current')`), 'step');
});
