// Security page /security (docs/NEW_PAGES_DESIGN.md, section 4). Written before the page, 17 Dec 2026.
// (tests/site/security.test.mjs is the home page's security cards; this file is the page.)
// Run: npm run build, then node --test tests/site/security-page.test.mjs (or SITE_URL=http://localhost:3100).
//
// The rule for this page: every fact must already be in the approved privacy policy, nothing is invented, and no
// badge or claim we can't back (no certificates, no "bank-grade", no nightly backups: the live database has none yet).
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PRIVACY = fs.readFileSync(path.join(ROOT, 'src/app/(v2)/privacy/page.tsx'), 'utf8').replace(/\s+/g, ' ');
const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/security');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

/** Each glance fact on the page, and the words in the privacy policy that back it. */
const FACTS = [
  ['Encrypted', 'Data is encrypted in transit and at rest'],
  ['Stored in London', 'held in London'],
  ['Read-only bank connection', 'The connection is read-only'],
  ['Not used to train AI', 'does not use it to train its models'],
  ['Never sold', 'We do not sell your data'],
];

let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 16900 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/secpage-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
  await send('Page.navigate', { url: PAGE });
  await wait(`document.querySelector('#page-title')`, 30000);
  await sleep(1500);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const body = async () => norm(await ev('document.querySelector("main")?.textContent || document.body.textContent'));

test('Security page: every glance fact is already in the privacy policy', () => {
  for (const [, backing] of FACTS) assert.ok(PRIVACY.includes(backing), `privacy policy says "${backing}"`);
});

test('Security page: a draft, out of Google, with a plain title', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('meta[name="robots"]')?.content`), 'noindex, follow');
  assert.match(norm(await ev(`document.querySelector('#page-title').textContent`)), /How we keep your books safe/);
});

test('Security page: the facts at a glance, each linking to the privacy policy', { skip }, async () => {
  const items = await ev(`[...document.querySelectorAll('.sc-glance li')].map(l=>({t:l.querySelector('b,h3')?.textContent.trim(),a:l.querySelector('a')?.getAttribute('href')}))`);
  assert.deepEqual(items.map((i) => i.t), FACTS.map(([t]) => t));
  for (const i of items) assert.match(i.a || '', /^\/privacy#/, `${i.t} links to the privacy policy`);
});

test('Security page: the four live security cards from the home page', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('.bk-trust .fact').length`), 4);
});

test('Security page: what we will never do', { skip }, async () => {
  const never = norm(await ev(`document.querySelector('.sc-never')?.textContent`));
  for (const bit of [/password/i, /sign-in code/i, /payment/i, /train/i, /sell/i]) assert.match(never, bit);
});

test('Security page: your part, the providers and your rights', { skip }, async () => {
  assert.ok((await ev(`document.querySelectorAll('.sc-yours li').length`)) >= 4);
  const t = await body();
  for (const p of ['Vercel', 'Railway', 'Supabase', 'Anthropic', 'TrueLayer', 'Stripe']) assert.ok(t.includes(p), `${p} listed`);
});

test('Security page: a way to report a problem, by email, and a security.txt', { skip }, async () => {
  assert.ok(await ev(`[...document.querySelectorAll('.sc-report a')].some(a=>a.getAttribute('href')==='mailto:info@kownt.ai')`));
  const res = await fetch(new URL('/.well-known/security.txt', PAGE));
  assert.equal(res.status, 200);
  const txt = await res.text();
  assert.match(txt, /^Contact: mailto:info@kownt\.ai$/m);
  const exp = /^Expires: (.+)$/m.exec(txt);
  assert.ok(exp, 'has an Expires line');
  const days = (Date.parse(exp[1]) - Date.now()) / 86400000;
  assert.ok(days > 30 && days < 366, `expires in ${Math.round(days)} days (under a year, as the standard asks)`);
});

test('Security page: no claims we cannot back', { skip }, async () => {
  const t = await body();
  for (const banned of [/bank-grade/i, /military-grade/i, /nightly/i, /backed up/i, /\bSOC ?2\b/i, /ISO ?27001/i, /100% secure/i, /unhackable/i]) assert.doesNotMatch(t, banned);
});

test('Security page on a phone: no sideways scroll', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(700);
  assert.ok(await ev(`document.documentElement.scrollWidth<=innerWidth`));
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
});

// ---- More engaging, 18 Dec 2026 (added before the changes were built).
test('Security page: a picture of what protects your books, with words for screen readers', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('.pg-hero .sc-shield[role="img"][aria-label]')`), 'shield picture in the hero');
  const label = await ev(`document.querySelector('.sc-shield').getAttribute('aria-label')`);
  for (const bit of [/encrypted/i, /London/, /read-only/i, /two-step/i, /audit/i]) assert.match(label, bit);
});

test('Spot the fake: real or fake messages, each answer explained', { skip }, async () => {
  const n = await ev(`document.querySelectorAll('.sc-spot .sc-msg').length`);
  assert.ok(n >= 4, `${n} messages`);
  assert.equal(await ev(`[...document.querySelectorAll('.sc-spot button')].every(b=>b.type==='button')`), true);
  assert.equal(await ev(`document.querySelectorAll('.sc-spot .sc-msg-why').length`), 0, 'answers hidden until you choose');
  // The first message asks for a sign-in code: fake.
  await ev(`document.querySelector('.sc-spot .sc-msg button[data-guess="fake"]').click()`);
  assert.ok(await wait(`!!document.querySelector('.sc-spot .sc-msg .sc-msg-why')`), 'explains');
  assert.match(norm(await txt('.sc-spot .sc-msg[data-result]')), /right/i);
  assert.match(norm(await txt('.sc-spot .sc-msg .sc-msg-why')), /never ask/i);
  // Answer the rest: the status line counts them.
  await ev(`[...document.querySelectorAll('.sc-spot .sc-msg:not([data-result]) button[data-guess="real"]')].forEach(b=>b.click())`);
  assert.ok(await wait(`/\\d of ${n}/.test(document.querySelector('.sc-spot [role="status"]')?.textContent||'')`), 'a score');
  assert.equal(await ev(`document.querySelectorAll('.sc-spot .sc-msg[data-answer="real"]').length>=1`), true, 'at least one real message, so it is not "always fake"');
});

test('Your part: a checklist that fills a ring as you tick', { skip }, async () => {
  const boxes = await ev(`document.querySelectorAll('.sc-yours li input[type="checkbox"]').length`);
  assert.ok(boxes >= 4, `${boxes} habits to tick`);
  assert.match(norm(await txt('.sc-yours [role="status"]')), new RegExp(`0 of ${boxes}`));
  await ev(`document.querySelectorAll('.sc-yours li input[type="checkbox"]')[0].click()`);
  assert.ok(await wait(`/1 of ${boxes}/.test(document.querySelector('.sc-yours [role="status"]')?.textContent||'')`));
  await ev(`[...document.querySelectorAll('.sc-yours li input[type="checkbox"]')].filter(i=>!i.checked).forEach(i=>i.click())`);
  assert.ok(await wait(`/all done|nice work|all four/i.test(document.querySelector('.sc-yours [role="status"]')?.textContent||'')`), 'praise when every box is ticked');
});

// ---- Animated and more professional, 18 Dec 2026 (added before the changes were built).
// 18 Dec 2026: the owner asked to remove the "How your data travels" section, so this test now checks it is gone.
test('How your data travels: the section has been removed', { skip }, async () => {
  assert.equal(await ev(`!!document.querySelector('.sc-flow, #sc-flow-title')`), false, 'no data-travels diagram');
  assert.doesNotMatch(await ev(`document.querySelector('main').innerText`), /How your data travels/i);
});

test('Report a problem: a clear email button', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('.sc-report a.btn[href="mailto:info@kownt.ai"]')`));
  assert.ok((await ev(`document.querySelectorAll('.sc-report ol li').length`)) >= 3, 'what to include, as steps');
});

test('Keep reading: every card has a picture', { skip }, async () => {
  const cards = await ev(`document.querySelectorAll('.pg-next li').length`);
  assert.ok(cards >= 2, `${cards} cards`);
  assert.equal(await ev(`document.querySelectorAll('.pg-next li .pg-next-img img').length`), cards);
});

test('Security page with reduced motion: nothing moves', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await sleep(300);
  assert.equal(await ev(`getComputedStyle(document.querySelector('.sc-shield-chip')).animationName`), 'none');
  await send('Emulation.setEmulatedMedia', { features: [] });
});

// ---- Background drawings like the home page, 18 Dec 2026 (added before the change).
test('Security page: background drawings and ribbon like the home page, decorative only', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  assert.ok(await ev(`!!document.querySelector('.pg-hero .pm-deco .pm-ribbon')`), 'the moving ribbon behind the heading');
  const decorated = await ev(`document.querySelectorAll('main .has-deco > .pm-deco svg:not(.pm-ribbon)').length`);
  assert.ok(decorated >= 6, `${decorated} line drawings across the page`);
  assert.ok(await ev(`!!document.querySelector('section.sc-report .pm-deco')`), 'the navy report band has them too');
  assert.equal(await ev(`[...document.querySelectorAll('.pm-deco')].every(d=>d.getAttribute('aria-hidden')==='true'&&getComputedStyle(d).pointerEvents==='none')`), true, 'hidden from screen readers, never in the way of a click');
});

test('Security page: no errors in the browser console', { skip }, async () => {
  assert.deepEqual(errors.filter((e) => !/Download the React DevTools/.test(e)), []);
});
