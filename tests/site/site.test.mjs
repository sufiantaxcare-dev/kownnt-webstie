// Whole-site checks for the new design build (14 Dec 2026): header, links, old pages, no errors.
// Run: npm run build, then node --test tests/site/site.test.mjs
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

test('Home: the new design, with no prototype controls and no script errors', { skip }, async () => {
  assert.equal(await ev(`!!document.querySelector('.proto')`), false, 'no prototype switch bar');
  assert.equal(await ev(`document.querySelector('#hero').dataset.v`), 'stage');
  assert.equal(await ev(`getComputedStyle(document.body).backgroundColor`), 'rgb(255, 255, 255)');
  await ev(`window.scrollTo(0, document.body.scrollHeight/2)`); await sleep(800);
  await ev(`window.scrollTo(0, document.body.scrollHeight)`); await sleep(800);
  assert.deepEqual(errors, []);
});

test('Home: title, description and structured data', { skip }, async () => {
  assert.match(await ev(`document.title`), /kownt\.ai/);
  assert.ok((await ev(`document.querySelector('meta[name="description"]')?.content||''`)).length > 50);
  assert.ok(await ev(`document.querySelectorAll('script[type="application/ld+json"]').length`) >= 1);
  assert.equal(await ev(`document.querySelectorAll('h1').length`), 1, 'one main heading');
});

test('Header: real menu, log in and sign-up links', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('.hdr .login').getAttribute('href')`), 'https://app.kownt.ai/login');
  assert.equal(await ev(`document.querySelector('.hdr .hdr-actions .btn-primary').getAttribute('href')`), 'https://app.kownt.ai');
  const groups = await ev(`[...document.querySelectorAll('.hdr .nav > *')].map(e=>e.textContent.trim())`);
  assert.deepEqual(groups, ['Product', 'Solutions', 'Resources', 'Pricing']);
  await ev(`document.querySelector('.hdr .nav button[data-group="Solutions"]').click()`);
  assert.ok(await wait(`(()=>{const p=document.querySelector('.hdr .nav-panel[data-group="Solutions"]');return p&&!!p.offsetParent&&!!p.querySelector('a[href="/accountants"]')})()`), 'Solutions panel opens with real pages');
  assert.equal(await ev(`document.querySelector('.hdr .nav button[data-group="Solutions"]').getAttribute('aria-expanded')`), 'true');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  assert.ok(await wait(`!document.querySelector('.hdr .nav-panel[data-group="Solutions"]')?.offsetParent`), 'Esc closes it');
});

test('Header menu: a floating white card under its button, each page a row with a photo', { skip }, async () => {
  await go(PAGE, 1440, 900);
  await ev(`document.querySelector('.hdr .nav button[data-group="Solutions"]').click()`);
  assert.ok(await wait(`!!document.querySelector('.hdr .nav-panel[data-group="Solutions"]')?.offsetParent`), 'panel opens');
  await sleep(400);
  const m = await ev(`(()=>{const p=document.querySelector('.hdr .nav-panel[data-group="Solutions"]');const b=document.querySelector('.hdr .nav button[data-group="Solutions"]').getBoundingClientRect();const r=p.getBoundingClientRect();const cs=getComputedStyle(p);
    const rows=[...p.querySelectorAll('a.nav-row')];
    return {w:r.width,top:r.top-b.bottom,mid:Math.abs((r.left+r.width/2)-(b.left+b.width/2)),radius:parseFloat(cs.borderTopLeftRadius),bg:cs.backgroundColor,
      rows:rows.length,thumbs:rows.filter(a=>{const t=a.querySelector('.nav-thumb');return t&&t.getBoundingClientRect().width>=52&&t.getBoundingClientRect().width<=72}).length,
      photos:rows.filter(a=>a.querySelector('.nav-thumb img')?.complete&&a.querySelector('.nav-thumb img').naturalWidth>0).length,
      titles:rows.map(a=>a.querySelector('b')?.textContent),blurbs:rows.filter(a=>a.querySelector('span:not(.nav-thumb)')?.textContent.length>5).length}})()`);
  assert.ok(m.w >= 360 && m.w <= 760, `card width ${m.w}`);
  assert.ok(m.top >= 4 && m.top <= 24, `card sits just under the button (${m.top}px gap)`);
  assert.ok(m.mid <= 2 || m.w > 600, `card is centred under its button (off by ${m.mid}px)`);
  assert.ok(m.radius >= 14, 'rounded card');
  assert.equal(m.bg, 'rgb(255, 255, 255)');
  assert.ok(m.rows >= 1, 'one row per live page');
  assert.equal(m.thumbs, m.rows, 'every row has a square photo box');
  assert.ok(m.photos >= 1, 'pages with a menu photo show it');
  assert.equal(m.blurbs, m.rows, 'every row has its one grey line');
  // On a page with a dark hero the button turns into a pill
  assert.ok(await ev(`parseFloat(getComputedStyle(document.querySelector('.hdr .nav button[data-group="Solutions"]')).borderTopLeftRadius)>=16`), 'pill-shaped menu buttons');
  await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
});

test('Home: every "Start free trial" goes to sign-up', { skip }, async () => {
  const hrefs = await ev(`[...document.querySelectorAll('a')].filter(a=>/Start (free|30-day free) trial/.test(a.textContent)).map(a=>a.getAttribute('href'))`);
  assert.ok(hrefs.length >= 3);
  assert.deepEqual([...new Set(hrefs)], ['https://app.kownt.ai']);
});

test('Phone: menu sheet lists the real pages', { skip }, async () => {
  await go(PAGE, 390, 844, true);
  await ev(`document.querySelector('#menuBtn').click()`);
  assert.ok(await wait(`document.querySelector('#mnav').dataset.open==='true'&&!!document.querySelector('#mnav a[href="/pricing"]')&&!!document.querySelector('#mnav a[href="/accountants"]')`), 'sheet open with page links');
  assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true);
});

test('Other pages keep working while they wait for the new design', { skip }, async () => {
  await go(PAGE.replace(/\/$/, '') + '/pricing');
  assert.ok(await ev(`!!document.querySelector('main h1')`), 'pricing page renders');
  assert.ok(await ev(`!!document.querySelector('header')&&!!document.querySelector('footer')`), 'has a header and footer');
  await go(PAGE.replace(/\/$/, '') + '/no-such-page');
  assert.match(await ev(`document.body.textContent`), /couldn.t find that page/i);
});

test('Business email: not on the home page; the footer links to the Google statement on the privacy page', { skip }, async () => {
  await go(PAGE);
  assert.equal(await ev(`!!document.querySelector('section#email')`), false, 'no email section on the home page');
  assert.equal(await ev(`document.querySelector('.foot a[href="/privacy#google-microsoft"]')?.textContent.trim()`), 'How we use your email');
  const r = await fetch(new URL('/privacy', PAGE)); const html = await r.text();
  assert.ok(r.ok && /id="google-microsoft"/.test(html), 'privacy page has the Google and Microsoft section');
  assert.match(html, /Limited Use requirements/);
});

test('Home: every link to another page on this site opens a real page', { skip }, async () => {
  await go(PAGE);
  const hrefs = await ev(`[...new Set([...document.querySelectorAll('a[href^="/"]')].map(a=>a.getAttribute('href').split('#')[0]).filter(h=>h&&h!=='/'))]`);
  assert.ok(hrefs.length >= 5, `found ${hrefs.length} links`);
  const bad = [];
  for (const h of hrefs) {
    const r = await fetch(new URL(h, PAGE));
    const body = await r.text();
    if (!r.ok || /<title>Page not found/i.test(body)) bad.push(`${h} (${r.status})`);
  }
  assert.deepEqual(bad, []);
});
