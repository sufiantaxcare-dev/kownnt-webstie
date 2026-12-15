// Blog, article, MTD checker and switch: background, motion and interaction (15 Dec 2026, docs/PAGES_DESIGN_PLAN.md).
// Run: npm run build, then node --test tests/site/content-pages.test.mjs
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
const scrollMid = (sel) => ev(`(()=>{const el=document.querySelector('${sel}');const r=el.getBoundingClientRect();window.scrollTo(0,scrollY+r.top+r.height/2-innerHeight/2)})()`);

// ---------- blog ----------
test('Blog: paper and columns drawings behind the heading', { skip }, async () => {
  await go(ROOT + '/blog');
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .pm-paper').length`), 1);
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .pm-columns').length`), 1);
});

test('Blog: topic chips filter, announce the count, and the list animates in', { skip }, async () => {
  await go(ROOT + '/blog');
  // With no published guides there are no chips: redo-4.test.mjs checks the empty state instead.
  if (!(await ev(`!!document.querySelector('.ct-topics')`))) return;
  assert.equal(await ev(`document.querySelector('.ct-topics button[aria-pressed="true"]').textContent.trim().startsWith('All guides')`), true);
  const before = await ev(`document.querySelector('.ct-blog-list [aria-live]').textContent`);
  await ev(`document.querySelectorAll('.ct-topics button')[1].click()`);
  assert.ok(await wait(`document.querySelectorAll('.ct-topics button')[1].getAttribute('aria-pressed')==='true'`), 'chip pressed');
  const topic = await ev(`document.querySelectorAll('.ct-topics button')[1].firstChild.textContent.trim()`);
  assert.ok(await wait(`document.querySelector('.ct-blog-list [aria-live]').textContent.includes(${JSON.stringify(topic)})`), `announces ${topic} (was "${before}")`);
  assert.equal(await ev(`document.querySelector('.ct-results').dataset.topic`), topic, 'list re-keyed for its entrance');
});

test('Blog: no dead "#newsletter" link when a topic is empty', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('a[href="#newsletter"]').length`), 0);
});

// ---------- article ----------
const ART = ROOT + '/blog/self-assessment-deadline';
test('Article: no background drawings, reading comes first', { skip }, async () => {
  await go(ART);
  assert.equal(await ev(`document.querySelectorAll('.ct-article-hero .deco').length`), 0);
});

test('Article: reading line fills and says how many minutes are left', { skip }, async () => {
  await go(ART);
  assert.equal(await ev(`document.querySelector('[data-readline]').dataset.minutes`), '7');
  assert.ok(await ev(`!!document.querySelector('[data-read]')`), 'text marked for the line');
  await scrollMid('[data-read]');
  assert.ok(await wait(`(()=>{const p=+getComputedStyle(document.querySelector('[data-readline]')).getPropertyValue('--p');return p>0.15&&p<0.95})()`), 'part way');
  assert.match(await ev(`document.querySelector('[data-readleft]').textContent`), /^\d+ min left$/);
  await ev(`window.scrollTo(0, document.documentElement.scrollHeight)`);
  assert.ok(await wait(`document.querySelector('[data-readleft]').textContent==='Finished'`), 'finished at the end');
});

test('Article: contents show where you are', { skip }, async () => {
  await go(ART);
  const id = await ev(`document.querySelectorAll('.ct-prose section[id]')[1].id`);
  await ev(`document.getElementById('${id}').scrollIntoView()`); await sleep(300);
  assert.ok(await wait(`document.querySelector('.toc-d a[aria-current]')?.getAttribute('href')==='#${id}'`), 'current section highlighted');
});

test('Article: copy link puts the address on the clipboard and says so', { skip }, async () => {
  await go(ART);
  await send('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'], origin: new URL(ART).origin });
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const c = await ev(`(()=>{const b=document.querySelector('.ct-copy');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`);
  await sleep(300);
  await send('Input.dispatchMouseEvent', { type: 'mousePressed', x: c[0], y: c[1], button: 'left', clickCount: 1 });
  await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: c[0], y: c[1], button: 'left', clickCount: 1 });
  assert.ok(await wait(`document.querySelector('.ct-copy').textContent.includes('Link copied')`), 'confirms');
  assert.equal(await ev(`navigator.clipboard.readText()`), ART, 'the page address is on the clipboard');
  assert.ok(await ev(`document.querySelector('.ct-copy [aria-live], .ct-copy-wrap [aria-live]') !== null`), 'announced');
});

// ---------- MTD checker ----------
const MTD = ROOT + '/tools/mtd-checker';
const type = (i, v) => ev(`(()=>{const el=document.querySelectorAll('.ct-money input')[${i}];const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(el,${JSON.stringify(v)});el.dispatchEvent(new Event('input',{bubbles:true}))})()`);

test('MTD checker: VAT boxes and calendar behind the heading', { skip }, async () => {
  await go(MTD);
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .m-vatboxes').length`), 1);
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .m-calendar').length`), 1);
});

test('MTD checker: three numbered steps ending in the answer', { skip }, async () => {
  assert.deepEqual(await ev(`[...document.querySelectorAll('.ct-tool .ct-step-n')].map(e=>e.textContent.trim())`), ['1', '2', '3']);
  assert.equal(await ev(`document.querySelectorAll('.ct-mtl li').length`), 3, 'timeline of the three start dates');
});

test('MTD checker: the timeline lights the year you start', { skip }, async () => {
  await type(1, '35000');
  assert.ok(await wait(`/6 April 2027/.test(document.querySelector('.ct-result-title')?.textContent||'')`), 'answer');
  assert.ok(await wait(`document.querySelector('.ct-mtl li[data-state="start"]')?.dataset.year==='2025 to 2026'`), '2027 stage lit');
  assert.equal(await ev(`document.querySelector('.ct-mtl').dataset.at`), '1');
  await type(0, '60000');
  assert.ok(await wait(`document.querySelector('.ct-mtl li[data-state="start"]')?.dataset.year==='2024 to 2025'`), 'already applies');
  await type(0, ''); await type(1, ''); await type(2, '10000');
  assert.ok(await wait(`document.querySelector('.ct-result').dataset.tone==='clear'`));
  assert.equal(await ev(`document.querySelectorAll('.ct-mtl li[data-state="start"]').length`), 0, 'nothing lit when under');
  assert.equal(await ev(`document.querySelector('.ct-mtl li[data-year="2026 to 2027"]').dataset.state`), 'under');
});

// ---------- switch ----------
const SW = ROOT + '/switch';
test('Switch: a moving path behind the heading', { skip }, async () => {
  await go(SW);
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .pm-path').length`), 1);
});

test('Switch: the steps line draws as you scroll', { skip }, async () => {
  await go(SW);
  await ev(`localStorage.removeItem('kownt-switch-checklist')`);
  await scrollMid('.ct-timeline');
  assert.ok(await wait(`(()=>{const v=+getComputedStyle(document.querySelector('.ct-timeline')).getPropertyValue('--tp');return v>0.05&&v<=1})()`), 'line part drawn');
  assert.ok(await wait(`document.querySelectorAll('.ct-timeline li[data-on]').length>=1`), 'steps reached light up');
});

test('Switch: moving checklist ticks, counts, keeps on this device, resets', { skip }, async () => {
  await go(SW);
  const total = await ev(`document.querySelectorAll('.ct-check input[type=checkbox]').length`);
  assert.ok(total >= 8, `${total} items`);
  assert.match(await ev(`document.querySelector('.ct-check-count').textContent`), new RegExp(`^0 of ${total} done`));
  await ev(`document.querySelectorAll('.ct-check input[type=checkbox]')[0].click()`);
  await ev(`document.querySelectorAll('.ct-check input[type=checkbox]')[1].click()`);
  assert.ok(await wait(`document.querySelector('.ct-check-count').textContent.startsWith('2 of ${total}')`));
  assert.ok(await ev(`parseFloat(document.querySelector('.ct-check-bar i').style.width)>0`), 'progress bar moves');
  assert.match(await ev(`document.querySelector('.ct-check').textContent`), /this device/i);
  await send('Page.reload'); await sleep(2200);
  assert.ok(await wait(`document.querySelector('.ct-check-count').textContent.startsWith('2 of ${total}')`), 'kept after reload');
  await ev(`document.querySelector('.ct-check-reset').click()`);
  assert.ok(await wait(`document.querySelector('.ct-check-count').textContent.startsWith('0 of ${total}')`), 'reset');
  await ev(`localStorage.removeItem('kownt-switch-checklist')`);
});
