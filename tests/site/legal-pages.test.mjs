// Design layer for privacy, terms, support, resources and 404 (15 Dec 2026, docs/PAGES_DESIGN_PLAN.md).
// Run: npm run build, then node --test tests/site/legal-pages.test.mjs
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
const scrollTo = (y) => ev(`window.scrollTo(0, ${y})`);

test('Privacy: faint padlock, reading line that fills, "min left"', { skip }, async () => {
  await go(ROOT + '/privacy');
  assert.equal(await ev(`document.querySelectorAll('.lg-motif .deco .m-lock').length`), 1, 'padlock motif');
  assert.ok(await ev(`!!document.querySelector('[data-readline]') && !!document.querySelector('[data-read]')`), 'reading line present');
  const p0 = await ev(`+getComputedStyle(document.querySelector('[data-readline]')).getPropertyValue('--p') || 0`);
  await scrollTo(`document.documentElement.scrollHeight * 0.5`); await sleep(400);
  const p1 = await ev(`+getComputedStyle(document.querySelector('[data-readline]')).getPropertyValue('--p') || 0`);
  assert.ok(p1 > p0 + 0.2, `line fills (${p0} -> ${p1})`);
  assert.match(await ev(`document.querySelector('[data-readleft]').textContent`), /\d+ min left/);
});

test('Privacy: every section heading has a copy-link button that says "Link copied"', { skip }, async () => {
  await send('Browser.grantPermissions', { permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => {});
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  const n = await ev(`document.querySelectorAll('.prose > section').length`);
  assert.equal(await ev(`document.querySelectorAll('.prose > section .lg-copy').length`), n, 'one per section');
  const b = `document.querySelector('#google-microsoft .lg-copy')`;
  assert.ok(await ev(`!!${b}`), 'Google section has one');
  assert.equal(await ev(`${b}.tagName`), 'BUTTON', 'a real button (keyboard)');
  await ev(`${b}.click()`);
  assert.ok(await wait(`/Link copied/.test(${b}.textContent)`), 'confirms');
  const clip = await ev(`navigator.clipboard.readText().catch(()=>'')`);
  if (clip) assert.match(clip, /\/privacy#google-microsoft$/);
});

test('Privacy: back to top appears after scrolling and takes you up', { skip }, async () => {
  await scrollTo(3000); await sleep(400);
  assert.ok(await wait(`document.querySelector('.lg-top')?.dataset.show==='true'`), 'shows');
  await ev(`document.querySelector('.lg-top').click()`);
  assert.ok(await wait(`window.scrollY < 40`, 5000), 'back at the top');
  assert.equal(await ev(`document.querySelector('.lg-top').dataset.show`), 'false');
});

test('Terms: faint paper motif and the same reading aids', { skip }, async () => {
  await go(ROOT + '/terms');
  assert.equal(await ev(`document.querySelectorAll('.lg-motif .deco .pm-paper').length`), 1);
  assert.ok(await ev(`!!document.querySelector('[data-readline]')`));
  assert.equal(await ev(`document.querySelectorAll('.prose > section .lg-copy').length`), await ev(`document.querySelectorAll('.prose > section').length`));
  assert.ok(await ev(`!!document.querySelector('.lg-top')`));
});

const typeIn = (sel, text) => ev(`(()=>{const i=document.querySelector('${sel}');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,${JSON.stringify(text)});i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
const shown = `[...document.querySelectorAll('.prose > section')].filter(s=>!s.hidden).map(s=>s.id)`;

test('Support: question bubble, and help search filters the answers as you type', { skip }, async () => {
  await go(ROOT + '/support');
  assert.equal(await ev(`document.querySelectorAll('.lg-motif .deco .pm-bubble').length`), 1, 'bubble motif');
  assert.ok(await ev(`!!document.querySelector('#helpSearch')`), 'search box');
  await typeIn('#helpSearch', 'receipt');
  assert.ok(await wait(`JSON.stringify(${shown})==='["receipts"]'`), 'only the receipt answer');
  assert.match(await ev(`document.querySelector('.lg-search-count').textContent`), /1 answer/);
  await typeIn('#helpSearch', 'zzqx');
  assert.ok(await wait(`(${shown}).length===0`), 'nothing matches');
  assert.ok(await ev(`!!document.querySelector('.lg-search-none:not([hidden]) a[href^="mailto:"]')`), 'offers to email us');
  await typeIn('#helpSearch', '');
  assert.ok(await wait(`(${shown}).length===7`), 'all back');
});

test('Support: contact cards with real ways to get help', { skip }, async () => {
  const hrefs = await ev(`[...document.querySelectorAll('.lg-contact a')].map(a=>a.getAttribute('href'))`);
  assert.ok(hrefs.length >= 3);
  assert.ok(hrefs.some((h) => h.startsWith('mailto:')), 'email');
  assert.ok(hrefs.includes('/privacy'), 'privacy');
});

test('Resources: calendar motif and a 12-month VAT timeline that follows your choice', { skip }, async () => {
  await go(ROOT + '/resources');
  assert.equal(await ev(`document.querySelectorAll('.pg-hero .deco .m-calendar').length`), 1, 'calendar motif');
  assert.ok(await wait(`document.querySelectorAll('.rs-year li').length===12`), '12 months');
  assert.equal(await ev(`document.querySelectorAll('.rs-year li.is-end').length`), 4, 'quarterly: 4 period ends');
  assert.equal(await ev(`document.querySelectorAll('.rs-year li.is-next').length`), 1, 'next due marked');
  await ev(`document.querySelector('input[name="vat-pattern"][value="monthly"]').click()`);
  assert.ok(await wait(`document.querySelectorAll('.rs-year li.is-end').length===12`), 'monthly: every month');
});

test('404: lost receipt drifting, a page finder and popular links', { skip }, async () => {
  await go(ROOT + '/no-such-page');
  assert.equal(await ev(`document.querySelectorAll('.nf .deco .m-receipt').length`), 1, 'receipt');
  await typeIn('#pageFind', 'pric');
  assert.ok(await wait(`[...document.querySelectorAll('.nf-results a')].some(a=>a.getAttribute('href')==='/pricing')`), 'finds pricing');
  await typeIn('#pageFind', 'zzqx');
  assert.ok(await wait(`!document.querySelector('.nf-none').hidden`), 'says nothing found');
  const pop = await ev(`[...document.querySelectorAll('.nf-popular a')].map(a=>a.getAttribute('href'))`);
  assert.ok(pop.includes('/pricing') && pop.includes('/support'), `popular links (${pop})`);
});

test('Legal pages fit a phone with the new aids', { skip }, async () => {
  for (const p of ['/privacy', '/support', '/resources', '/no-such-page']) {
    await go(ROOT + p, 390, 844, true);
    assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true, p);
  }
});
