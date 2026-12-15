// The contact page (/contact), built 15 Dec from wording already on the site. Nothing is collected: no form.
// Run: npm run build, then node --test tests/site/contact.test.mjs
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
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const scrollTo = (y) => ev(`window.scrollTo(0, ${y})`);

test('contact: the hero says how to reach us, with an email button', { skip }, async () => {
  await go(ROOT + '/contact');
  assert.equal(norm(await ev(`document.querySelector('h1')?.textContent`)), 'Talk to us. We reply Monday to Friday.');
  assert.ok(await ev(`!!document.querySelector('main .pg-hero a.btn-primary[href^="mailto:info@kownt.ai"]')`), 'email button in the hero');
  assert.equal(await ev(`document.querySelector('meta[name="robots"]')?.content || ''`), 'noindex, follow', 'draft stays out of search');
  assert.equal(await ev(`document.querySelectorAll('aside.draft').length`), 0, 'no draft banner on the page');
});

test('contact: one card for each reason to get in touch, every link real', { skip }, async () => {
  const cards = await ev(`[...document.querySelectorAll('.ct-ways a')].map(a=>({h:a.getAttribute('href'),t:a.querySelector('strong')?.textContent||''}))`);
  assert.ok(cards.length >= 5, `cards: ${cards.length}`);
  const hrefs = cards.map((c) => c.h);
  assert.ok(hrefs.some((h) => /^mailto:info@kownt\.ai\?subject=/.test(h)), 'email with a subject');
  assert.ok(hrefs.includes('/support'), 'support');
  assert.ok(hrefs.some((h) => /subject=Book%20a%20kownt\.ai%20demo/.test(h)), 'book a demo');
  assert.ok(hrefs.includes('/accountants'), 'practices');
  assert.ok(hrefs.includes('/privacy'), 'privacy');
  assert.ok(cards.every((c) => c.t.length > 3), 'every card has a title');
});

test('contact: nothing is collected (no form) and the tips come from the support page', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('main form, main input, main textarea').length`), 0);
  const tips = norm(await ev(`document.querySelector('.ct-tips')?.textContent`));
  assert.match(tips, /Tell us the email address you sign in with\./);
  assert.match(tips, /Never send us your password or two-step sign-in codes\. We will never ask for them\./);
});

test('contact: company details with the Companies House link and address', { skip }, async () => {
  const d = norm(await ev(`document.querySelector('.ct-company')?.textContent`));
  assert.match(d, /Tax Care Certified Accountants Limited/);
  assert.match(d, /11409294/);
  assert.match(d, /21st Floor, Alpha Tower, Suffolk Street Queensway, Birmingham, B1 1TT/);
  assert.ok(await ev(`!!document.querySelector('.ct-company a[href*="find-and-update.company-information.service.gov.uk/company/11409294"]')`));
  assert.ok(await ev(`!!document.querySelector('.ct-company img')`), 'team photo beside the details');
});

test('contact: ContactPage structured data, once', { skip }, async () => {
  const types = await ev(`[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)['@type'])`);
  assert.equal(types.filter((t) => t === 'ContactPage').length, 1);
});

test('contact on a phone: cards stack and nothing spills sideways', { skip }, async () => {
  await go(ROOT + '/contact', 390, 844, true);
  await ev(`document.querySelectorAll('[data-rv],[data-wipe]').forEach(e=>e.classList.add('in'))`); await sleep(600);
  const wide = await ev(`[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&!e.closest('[data-clip],.deco')}).slice(0,4).map(e=>e.tagName+'.'+e.className)`);
  assert.deepEqual(wide, []);
  const cols = await ev(`new Set([...document.querySelectorAll('.ct-ways li')].map(l=>Math.round(l.getBoundingClientRect().left))).size`);
  assert.equal(cols, 1, 'one column');
  assert.deepEqual(errors, []);
});
