// Phones get the desktop scroll effects too (15 Dec 2026): the home tour laptop and the ScrollStory block.
// Run: npm run build, then node --test tests/site/scroll-mobile.test.mjs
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
  const port = 13500 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/scm-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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


test('home tour on a phone: the laptop is pinned and the screens change as you scroll', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('#tourPin').offsetParent!==null`), true, 'pinned tour shown');
  assert.equal(await ev(`getComputedStyle(document.querySelector('.tour-mobile')).display`), 'none', 'stacked shots hidden');
  for (const i of [0, 1, 2]) {
    await atPin('#tourPin', i, 0.5, 3);
    assert.equal(await ev(`document.querySelector('#tourTabs li[data-on="true"]')?.dataset.i`), String(i), `tab ${i} on`);
    assert.equal(await inView('#laptop .lid'), true, `laptop screen on screen at step ${i}`);
    assert.equal(await inView(`#tourTabs li[data-i="${i}"]`), true, `tab ${i} text on screen`);
    assert.equal(await uncovered(`#tourTabs li[data-i="${i}"] h3`), true, `tab ${i} title not under the header`);
    const others = await ev(`[...document.querySelectorAll('#tourTabs li:not([data-on="true"])')].filter(l=>+getComputedStyle(l).opacity>0.05&&l.getBoundingClientRect().height>0).length`);
    assert.equal(others, 0, 'only the current tab shows');
    assert.ok(await ev(`+getComputedStyle(document.querySelectorAll('#lscr img')[${i}]).opacity`) > 0.9, `screen ${i} showing`);
  }
  assert.ok(await ev(`document.querySelector('#laptop').getBoundingClientRect().width`) > 330, 'laptop fills the phone width');
  assert.deepEqual(await spill('#product'), []);
});

for (const [path, sel] of [['/product', '.bk-story'], ['/accountants', '#acMonth'], ['/sole-traders', '#week'], ['/features/ai-bookkeeping', '.bk-story']]) {
  test(`ScrollStory on a phone (${path}): pinned, one step at a time`, { skip }, async () => {
    await send('Page.navigate', { url: ROOT + path }); await sleep(2500);
    const box = `document.querySelector('${sel}')`;
    assert.ok(await ev(`!!${box}`), 'story on the page');
    assert.equal(await ev(`${box}.querySelector('.bk-pin').offsetParent!==null`), true, 'pinned');
    assert.equal(await ev(`getComputedStyle(${box}.querySelector('.bk-mobile')).display`), 'none', 'stacked list hidden');
    const n = await ev(`${box}.querySelectorAll('.bk-steps > li').length`);
    const pinSel = `${sel} .bk-pin`;
    for (let i = 0; i < n; i++) {
      await atPin(pinSel, i, 0.5, n);
      assert.equal(await ev(`[...${box}.querySelectorAll('.bk-steps > li')].findIndex(l=>l.dataset.on==='true')`), i, `step ${i} on`);
      assert.equal(await inView(`${sel} .bk-frame`), true, `screen on screen at step ${i}`);
      assert.equal(await inView(`${sel} .bk-steps > li[data-on="true"]`), true, 'current step on screen');
      assert.equal(await uncovered(`${sel} .bk-steps > li[data-on="true"] .bk-st`), true, 'step title not covered');
      const others = await ev(`[...${box}.querySelectorAll('.bk-steps > li:not([data-on="true"])')].filter(l=>+getComputedStyle(l).opacity>0.05&&l.getBoundingClientRect().height>0).length`);
      assert.equal(others, 0, 'only the current step shows');
    }
    assert.deepEqual(await spill(sel), []);
  });
}

test('home on a phone: the smaller scroll effects run like desktop', { skip }, async () => {
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
  const scrollNear = (sel, f) => ev(`(()=>{const e=document.querySelector('${sel}');scrollTo(0,e.getBoundingClientRect().top+scrollY-innerHeight*${f})})()`);
  // film: grows as it comes up the screen
  await scrollNear('#film .film-frame', 0.95); await sleep(500);
  const fs1 = await ev(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fs')`);
  await scrollNear('#film .film-frame', 0.2); await sleep(500);
  const fs2 = await ev(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fs')`);
  assert.ok(fs1 < 0.6 && fs2 > fs1, `film grows with the scroll (${fs1} → ${fs2})`);
  // accountant photo zooms with the scroll
  await scrollNear('#share', 0.9); await sleep(500);
  const sc = await ev(`getComputedStyle(document.querySelector('#share').closest('.fart')).getPropertyValue('--sc')`);
  assert.notEqual(sc.trim(), '', 'accountant photo gets its scroll depth');
  // parallax layers move
  const par = await ev(`(()=>{const e=[...document.querySelectorAll('[data-par]')].find(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0});if(!e){const f=document.querySelector('[data-par]');scrollTo(0,f.getBoundingClientRect().top+scrollY-innerHeight*0.2);return 'moved'}return e.style.transform})()`);
  if (par === 'moved') { await sleep(500); assert.match(await ev(`document.querySelector('[data-par]').style.transform`), /translate3d/, 'parallax runs'); }
  else assert.match(par, /translate3d/, 'parallax runs');
  // pricing cards swing in (a 3D turn, no sideways slide on a phone)
  await scrollNear('#pricing .plans', 1.02); await sleep(500);
  const rot = await ev(`getComputedStyle(document.querySelector('#pricing .plan')).rotate`);
  assert.notEqual(rot, 'none', 'cards turn as they come in');
  assert.deepEqual(await spill('#pricing'), []);
});

test('inner page hero on a phone: the art drifts with the scroll like desktop', { skip }, async () => {
  await send('Page.navigate', { url: ROOT + '/contact' }); await sleep(2500);
  const el = await ev(`!!document.querySelector('[data-drift]')`);
  assert.ok(el, 'a drifting hero art on the page');
  await ev('scrollTo(0,300)'); await sleep(500);
  assert.notEqual((await ev(`getComputedStyle(document.querySelector('[data-drift]')).getPropertyValue('--sy')`)).trim(), '', 'drift runs on a phone');
});

test('reduced motion on a phone: tour and stories fall back to stacked shots', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
  assert.equal(await ev(`document.querySelector('#tourPin').offsetParent===null`), true);
  await send('Page.navigate', { url: ROOT + '/product' }); await sleep(2500);
  assert.equal(await ev(`document.querySelector('.bk-story .bk-pin').offsetParent===null`), true);
  await send('Emulation.setEmulatedMedia', { features: [] });
});
