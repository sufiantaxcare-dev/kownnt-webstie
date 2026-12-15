// FAQ section check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/faq.test.mjs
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
  const port = 13700 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/faq-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

const go = async () => { await ev(`document.querySelector('#faqList').scrollIntoView({block:'center'})`); await sleep(300); };
const wait = async (expr, ms = 6000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const shown = () => ev(`[...document.querySelectorAll('#faqList .fq')].filter(f=>!!f.offsetParent).length`);
const openK = () => ev(`[...document.querySelectorAll('#faqList .fq')].filter(f=>f.dataset.open==='true').map(f=>+f.dataset.k)`);
const search = (q) => ev(`(()=>{const i=document.querySelector('#faqQ');i.value=${JSON.stringify(q)};i.dispatchEvent(new Event('input',{bubbles:true}))})()`);

test('FAQ: questions arrive one after another and the first opens by itself', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('#faqList .fq.in').length`), 0, 'not before it is seen');
  await go();
  assert.ok(await wait(`document.querySelectorAll('#faqList .fq.in').length===6`, 4000), 'all six arrive');
  const d = await ev(`[...document.querySelectorAll('#faqList .fq')].map(f=>+f.style.getPropertyValue('--i'))`);
  assert.ok(d[5] > d[0], 'staggered');
  assert.ok(await wait(`document.querySelector('#faqList .fq').dataset.open==='true'`, 3000), 'first question opens');
  assert.match(await ev(`document.querySelector('#faqList .fq .fn').textContent`), /01/);
});

test('FAQ: one answer open at a time, with a link and no fake "helpful" vote', { skip }, async () => {
  await ev(`document.querySelectorAll('#faqList .fq button.fqb')[3].click()`); await sleep(200);
  assert.deepEqual(await openK(), [3]);
  assert.equal(await ev(`document.querySelectorAll('#faqList .fq button.fqb')[0].getAttribute('aria-expanded')`), 'false');
  const links = await ev(`[...document.querySelectorAll('#faqList .fq .fgo')].map(a=>a.getAttribute('href'))`);
  assert.equal(links.length, 6);
  assert.ok(links.every((h) => /^#(product|app|security|who|pricing)$/.test(h)), `links go to page sections (${links})`);
  assert.equal(await ev(`document.querySelectorAll('#faqList .fhelpful, #faqList .fhelp-yes').length`), 0, 'no helpful buttons that record nothing');
});

test('FAQ: search filters as you type and highlights the match', { skip }, async () => {
  await search('cancel');
  assert.equal(await shown(), 1);
  assert.match(await ev(`document.querySelector('#faqList .fq:not(.out) mark').textContent`), /cancel/i);
  assert.match(await ev(`document.querySelector('#faqCount').textContent`), /1 question/);
  await search('zzzz');
  assert.equal(await shown(), 0);
  assert.ok(await ev(`!!document.querySelector('#faqNone').offsetParent`), 'friendly empty message');
  await search('');
  assert.equal(await shown(), 6);
  assert.equal(await ev(`document.querySelectorAll('#faqList mark').length`), 0, 'highlights cleared');
});

test('FAQ: topic chips narrow the list', { skip }, async () => {
  await ev(`document.querySelector('#faqTopics button[data-t="billing"]').click()`); await sleep(200);
  assert.equal(await shown(), 2);
  assert.equal(await ev(`document.querySelector('#faqTopics button[data-t="billing"]').getAttribute('aria-pressed')`), 'true');
  await search('trial');
  assert.equal(await shown(), 1, 'topic and search work together');
  await search('');
  await ev(`document.querySelector('#faqTopics button[data-t="all"]').click()`); await sleep(200);
  assert.equal(await shown(), 6);
});

test('FAQ: arrow keys move between questions', { skip }, async () => {
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await ev(`document.querySelectorAll('#faqList button.fqb')[0].focus()`);
  const key = (k) => ev(`document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}',bubbles:true}))`);
  await key('ArrowDown');
  assert.equal(await ev(`[...document.querySelectorAll('#faqList button.fqb')].indexOf(document.activeElement)`), 1);
  await key('End');
  assert.equal(await ev(`[...document.querySelectorAll('#faqList button.fqb')].indexOf(document.activeElement)`), 5);
  await key('Home');
  assert.equal(await ev(`[...document.querySelectorAll('#faqList button.fqb')].indexOf(document.activeElement)`), 0);
});

test('FAQ on a phone: search and chips fit', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(500); await go();
  const over = await ev(`[...document.querySelectorAll('#faq .wrap *')].filter(e=>{const b=e.getBoundingClientRect();return b.width&&b.right>innerWidth+1}).length`);
  assert.equal(over, 0);
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
});

test('FAQ with reduced motion: everything is there straight away', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await ev('scrollTo(0,0)'); await send('Page.reload'); await sleep(2000);
  // the page can take a moment longer to start when the machine is busy
  for (let i = 0; i < 40 && (await ev(`document.querySelectorAll('#faqList .fq.in').length`)) < 6; i++) await sleep(100);
  assert.equal(await ev(`document.querySelectorAll('#faqList .fq.in').length`), 6);
  await send('Emulation.setEmulatedMedia', { features: [] });
});
