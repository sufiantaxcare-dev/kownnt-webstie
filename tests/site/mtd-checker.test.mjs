// Making Tax Digital checker: more engaging, like the tax calculator. Written before the change, 18 Dec 2026.
// The checker's rules are tested in content-pages.test.mjs; this file checks the example card, examples, sliders,
// the big start date with its countdown, the phone bar and reduced motion.
// Run: SITE_URL=http://localhost:3100 node --test tests/site/mtd-checker.test.mjs
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/tools/mtd-checker');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 16900 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/mtdcalc-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
  await desktop();
  await send('Page.navigate', { url: PAGE });
  await wait(`!!document.querySelector('.ct-tool .ct-money input')`, 30000);
  await sleep(1500); // let the page settle (hydration) before typing
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

async function desktop() { await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); }
async function phone() { await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); }
const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const box = (i) => `document.querySelectorAll('.ct-tool .ct-money input')[${i}]`;
async function type(i, value) {
  await ev(`(()=>{const el=${box(i)};el.focus();el.select()})()`);
  if (value === '') await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
  else await send('Input.insertText', { text: value });
  await sleep(120);
}
const clear = async () => { for (const i of [0, 1, 2]) await type(i, ''); };
const anim = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});return e?getComputedStyle(e).animationName:'missing'})()`);
/** Days from today to a date, as the page counts them (local midnight to local midnight). */
const daysTo = (y, m, d) => { const t = new Date(); return Math.round((new Date(y, m - 1, d) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 86400000); };

test('MTD checker first view: a live example card that changes by itself, hidden from screen readers', { skip }, async () => {
  assert.ok(await wait(`!!document.querySelector('.ct-step-answer .mtd-preview[aria-hidden="true"] .tx-preview-num')`), 'example card');
  const first = await txt('.mtd-preview .tx-preview-num');
  assert.ok(await wait(`document.querySelector('.mtd-preview .tx-preview-num')?.textContent!==${JSON.stringify(first)}`, 6000), 'moves on by itself');
  assert.ok((await ev(`document.querySelectorAll('.mtd-preview .tx-preview-dots i').length`)) >= 3);
});

test('MTD checker first view: example buttons preview on focus and fill the form on click', { skip }, async () => {
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const n = await ev(`document.querySelectorAll('.ct-step-answer button.tx-example').length`);
  assert.ok(n >= 3, `${n} examples`);
  const names = await ev(`[...document.querySelectorAll('.ct-step-answer button.tx-example')].map(b=>b.dataset.name)`);
  const landlord = names.indexOf('Landlord');
  assert.ok(landlord >= 0, 'a landlord example');
  await ev(`document.querySelectorAll('.ct-step-answer button.tx-example')[${landlord}].focus()`);
  assert.ok(await wait(`/6 April 2027/.test(document.querySelector('.mtd-preview')?.textContent||'')`), 'previews the landlord');
  await ev(`document.querySelectorAll('.ct-step-answer button.tx-example')[${landlord}].click()`);
  assert.ok(await wait(`document.querySelector('.ct-seg input[value="property"]').checked`), 'Landlord picked');
  assert.equal(await ev(`${box(1)}.value`), '34,000');
  assert.ok(await wait(`/6 April 2027/.test(document.querySelector('.ct-result-title')?.textContent||'')`));
});

test('MTD checker: a big start date with a countdown', { skip }, async () => {
  assert.ok(await wait(`/6 April 2027/.test(document.querySelector('.mtd-big .tx-headline')?.textContent||'')`), 'the date, big');
  const left = daysTo(2027, 4, 6);
  if (left > 0) assert.match(norm(await txt('.mtd-big .mtd-count')), new RegExp(`${left.toLocaleString('en-GB')} days? to go`));
  assert.ok(await ev(`(()=>{const b=document.querySelector('.mtd-big .mtd-bar');return !!b&&b.getAttribute('role')==='img'&&/2027/.test(b.getAttribute('aria-label'))})()`), 'income against the limit, with words for screen readers');
  const a = await anim('.mtd-big .tx-headline');
  assert.ok(a && a !== 'none' && a !== 'missing', `pops in (${a})`);
});

test('MTD checker: already in, and not yet, say so in the big card too', { skip }, async () => {
  await clear(); await type(0, '60000');
  assert.ok(await wait(`/already/i.test(document.querySelector('.mtd-big')?.textContent||'')`), 'already applies');
  await clear(); await type(2, '10000');
  assert.ok(await wait(`/not yet/i.test(document.querySelector('.mtd-big')?.textContent||'')`), 'not yet');
});

test('MTD checker: a slider under each year, so you can drag as well as type', { skip }, async () => {
  await clear();
  const n = await ev(`document.querySelectorAll('.ct-tool input[type="range"]').length`);
  assert.equal(n, 3, 'one per year');
  assert.equal(await ev(`[...document.querySelectorAll('.ct-tool input[type="range"]')].every(r=>{const l=r.closest('label');return l&&l.textContent.trim().length>0})`), true, 'labelled');
  await ev(`(()=>{const r=document.querySelectorAll('.ct-tool input[type="range"]')[1];Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(r,'40000');r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  assert.ok(await wait(`${box(1)}.value==='40,000'`), 'fills the box');
  assert.ok(await wait(`/6 April 2027/.test(document.querySelector('.ct-result-title')?.textContent||'')`));
});

test('MTD checker: your start date pulses on the timeline', { skip }, async () => {
  const a = await anim('.ct-mtl li[data-state="start"] .ct-mtl-dot');
  assert.ok(a && a !== 'none' && a !== 'missing', `pulses (${a})`);
});

test('MTD checker on a phone: a bar pinned to the bottom shows the answer until the answer is on screen', { skip }, async () => {
  await phone(); await sleep(600);
  await ev(`scrollTo(0,0)`); await sleep(400);
  assert.ok(await wait(`(()=>{const b=document.querySelector('.mtd-pin');if(!b||b.hidden)return false;const r=b.getBoundingClientRect();return getComputedStyle(b).display!=='none'&&r.bottom<=innerHeight+1})()`), 'bar pinned');
  assert.match(norm(await txt('.mtd-pin')), /6 April 2027/);
  await ev(`document.querySelector('.mtd-pin a').click()`); await sleep(900);
  assert.ok(await wait(`document.querySelector('.mtd-pin').hidden`, 3000), 'steps aside');
  assert.equal(await ev(`(scrollTo(200,scrollY),scrollX)`), 0, 'no sideways scroll');
  await desktop();
});

test('MTD checker with reduced motion: nothing moves', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await sleep(300);
  assert.equal(await anim('.mtd-big .tx-headline'), 'none');
  assert.equal(await anim('.ct-mtl li[data-state="start"] .ct-mtl-dot'), 'none');
  await send('Emulation.setEmulatedMedia', { features: [] });
});

test('MTD checker: no errors in the browser console', { skip }, async () => {
  assert.deepEqual(errors.filter((e) => !/Download the React DevTools/.test(e)), []);
});
