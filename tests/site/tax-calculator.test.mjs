// Sole trader tax calculator page (docs/NEW_PAGES_DESIGN.md, section 2). Written before the page, 17 Dec 2026.
// Run: npm run build, then node --test tests/site/tax-calculator.test.mjs
// (or SITE_URL=http://localhost:3100 to test the dev server).
// The figures come from src/lib/tax-estimate.ts, whose own tests (tax-estimate.test.mjs) check the maths.
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/tools/tax-calculator');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 16200 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/taxcalc-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
  await wait(`document.querySelector('.tx-tool input[name="turnover"]')`, 30000);
  await sleep(1500); // let the page settle (hydration) before typing
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

async function desktop() { await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); }
async function phone() { await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); }
const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
/** Types like a keyboard: focus, select all, insert. */
async function type(name, value) {
  await ev(`(()=>{const el=document.querySelector('.tx-tool input[name="${name}"]');el.focus();el.select()})()`);
  if (value === '') await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
  else await send('Input.insertText', { text: value });
  await sleep(120);
}
const choose = (group, value) => ev(`document.querySelector('.tx-tool input[name="${group}"][value="${value}"]').click()`);
/** Picks an earlier tax year from the dropdown, as a person would. */
const pickEarlier = (value) => ev(`(()=>{const s=document.querySelector('.tx-tool select[name="earlierYear"]');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(value)});s.dispatchEvent(new Event('change',{bubbles:true}))})()`);
const headline = () => txt('.tx-answer .tx-headline');

test('Tax calculator: a draft, kept out of Google, with a clear title', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('meta[name="robots"]')?.content`), 'noindex, follow');
  assert.match(await ev('document.title'), /tax calculator/i);
  assert.match(norm(await txt('h1')), /How much tax will I pay/);
});

test('Tax calculator: the tool is in the first screen, every field has a visible label', { skip }, async () => {
  const top = await ev(`document.querySelector('.tx-tool input[name="turnover"]').getBoundingClientRect().top`);
  assert.ok(top < H, `turnover field starts at ${Math.round(top)}px, inside the first screen`);
  const unlabelled = await ev(`[...document.querySelectorAll('.tx-tool input')].filter(i=>{const l=i.closest('label')||document.querySelector('label[for="'+i.id+'"]');return !l||!l.textContent.trim()}).length`);
  assert.equal(unlabelled, 0, 'no field without a label');
  assert.equal(await ev(`[...document.querySelectorAll('.tx-tool input[type="text"]')].every(i=>i.inputMode==='decimal')`), true, 'number keypad on phones');
  assert.equal(await ev(`document.querySelectorAll('.tx-tool button[type="submit"]').length`), 0, 'no Calculate button: it works as you type');
});

test('Tax calculator: empty first, then the answer appears as you type', { skip }, async () => {
  assert.match(await txt('.tx-answer'), /Enter your turnover/);
  await type('turnover', '38,000');
  await type('expenses', '8000');
  assert.ok(await wait(`/£4,532/.test(document.querySelector('.tx-answer .tx-headline')?.textContent||'')`), `headline ${await headline()}`);
  assert.match(await txt('.tx-answer [role="status"]'), /£4,532/, 'one status message for screen readers');
  const rows = norm(await txt('.tx-steps'));
  for (const bit of ['£38,000', '£8,000', '£30,000', '£12,570', '£3,486', '£1,046']) assert.ok(rows.includes(bit), `breakdown shows ${bit}`);
  assert.match(norm(await txt('.tx-answer')), /£378 a month/);
});

test('Tax calculator: when you pay, with payments on account', { skip }, async () => {
  const when = norm(await txt('.tx-when'));
  assert.match(when, /31 January 2027/);
  assert.match(when, /31 July 2027/);
  assert.match(when, /£2,266/);
  // The link to the payments-on-account guide appears only once that guide is published (drafts are never linked).
});

test('Tax calculator: Scotland and the tax year change the answer', { skip }, async () => {
  await choose('region', 'scotland');
  assert.ok(await wait(`/£3,483/.test(document.querySelector('.tx-steps')?.textContent||'')`), 'Scottish Income Tax');
  assert.match(norm(await txt('.tx-steps')), /intermediate rate/i); // shown mid-sentence in lower case
  await choose('year', '2026-27');
  assert.ok(await wait(`/31 January 2028/.test(document.querySelector('.tx-when')?.textContent||'')`), 'dates move with the year');
  await choose('region', 'uk');
  await choose('year', '2025-26');
  assert.ok(await wait(`/£4,532/.test(document.querySelector('.tx-answer .tx-headline')?.textContent||'')`));
});

test('Tax calculator: a hint when the £1,000 trading allowance would be better, never switched on by itself', { skip }, async () => {
  await type('turnover', '20000');
  await type('expenses', '300');
  assert.ok(await wait(`!!document.querySelector('.tx-hint-allowance')`), 'hint shown');
  assert.equal(await ev(`document.querySelector('.tx-tool input[name="tradingAllowance"]').checked`), false);
  await type('expenses', '5000');
  assert.ok(await wait(`!document.querySelector('.tx-hint-allowance')`), 'hint gone when expenses are bigger');
});

test('Tax calculator: a loss says so, with nothing to pay', { skip }, async () => {
  await type('turnover', '10000');
  await type('expenses', '14000');
  assert.ok(await wait(`/loss/i.test(document.querySelector('.tx-answer')?.textContent||'')`));
  assert.match(await headline(), /£0/);
});

test('Tax calculator: says what it leaves out, and that it is an estimate', { skip }, async () => {
  const t = norm(await txt('.tx-answer'));
  assert.match(t, /estimate/i);
  assert.match(norm(await ev('document.body.textContent')), /student loan/i);
  assert.match(norm(await ev('document.body.textContent')), /Awaiting review by a qualified accountant/);
});

test('Tax calculator on a phone: pinned answer bar, no sideways scroll', { skip }, async () => {
  await type('turnover', '38000');
  await type('expenses', '8000');
  assert.equal(await ev(`(()=>{const b=document.querySelector('.tx-pin');return !b||getComputedStyle(b).display==='none'||b.hidden})()`), true, 'no pinned bar on a computer');
  await phone(); await sleep(600);
  await ev(`scrollTo(0,0)`); await sleep(300);
  assert.ok(await wait(`(()=>{const b=document.querySelector('.tx-pin');if(!b||b.hidden)return false;const r=b.getBoundingClientRect();return getComputedStyle(b).display!=='none'&&r.bottom<=innerHeight+1&&r.top>innerHeight-140})()`), 'bar pinned at the bottom');
  assert.match(norm(await txt('.tx-pin')), /£4,532/);
  await ev(`document.querySelector('.tx-pin a, .tx-pin button').click()`); await sleep(900);
  assert.ok(await ev(`(()=>{const r=document.querySelector('.tx-answer').getBoundingClientRect();return r.top<innerHeight&&r.bottom>0})()`), 'tapping it shows the answer');
  assert.ok(await wait(`document.querySelector('.tx-pin').hidden||getComputedStyle(document.querySelector('.tx-pin')).opacity==='0'`, 3000), 'bar steps aside while the answer is on screen');
  assert.ok(await ev(`document.documentElement.scrollWidth<=innerWidth`), 'no sideways scroll');
  await desktop();
});

// ---- Redesign, 18 Dec 2026: more engaging answer (added before the redesign was built). Each starts on a fresh page.
async function fresh() {
  await desktop();
  await send('Page.navigate', { url: PAGE });
  await wait(`document.querySelector('.tx-tool input[name="turnover"]')`, 30000);
  await sleep(1200);
}

test('Tax calculator: "Try an example" fills the form and shows an answer', { skip }, async () => {
  await fresh();
  const btn = await ev(`(()=>{const b=document.querySelector('.tx-answer button.tx-example');return b?{type:b.type,text:b.textContent}:null})()`);
  assert.ok(btn, 'an example button in the empty answer');
  assert.equal(btn.type, 'button', 'it is not a submit button');
  await ev(`document.querySelector('.tx-answer button.tx-example').click()`);
  assert.ok(await wait(`/£4,532/.test(document.querySelector('.tx-answer .tx-headline')?.textContent||'')`), `headline ${await headline()}`);
  assert.match(await ev(`document.querySelector('.tx-tool input[name="turnover"]').value`), /38,?000/);
  assert.match(await ev(`document.querySelector('.tx-tool input[name="expenses"]').value`), /8,?000/);
});

test('Tax calculator: sliders for turnover and expenses move the answer', { skip }, async () => {
  for (const n of ['turnoverRange', 'expensesRange']) {
    assert.ok(await ev(`(()=>{const r=document.querySelector('.tx-tool input[type="range"][name="${n}"]');if(!r)return false;const l=r.closest('label')||document.querySelector('label[for="'+r.id+'"]');return !!(l&&l.textContent.trim())})()`), `${n} slider with a label`);
  }
  await ev(`(()=>{const r=document.querySelector('.tx-tool input[name="turnoverRange"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(r,'50000');r.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await wait(`/50,?000/.test(document.querySelector('.tx-tool input[name="turnover"]').value)`), 'the turnover box follows the slider');
  // £50,000 − £8,000 = £42,000 profit: tax £5,886 + NI £1,766 = £7,652
  assert.ok(await wait(`/£7,652/.test(document.querySelector('.tx-answer .tx-headline')?.textContent||'')`), `headline ${await headline()}`);
});

test('Tax calculator: quick facts, a share ring and where the profit goes', { skip }, async () => {
  await type('turnover', '38000');
  await type('expenses', '8000');
  assert.ok(await wait(`/£4,532/.test(document.querySelector('.tx-answer .tx-headline')?.textContent||'')`));
  const stats = norm(await txt('.tx-stats'));
  assert.match(stats, /You keep/);
  assert.match(stats, /£25,468/, 'keeps £30,000 − £4,532');
  assert.match(stats, /15\.1%/, 'tax rate on profit: £4,532 of £30,000');
  assert.ok(await ev(`!!document.querySelector('.tx-ring svg')`), 'a ring chart');
  assert.ok(await ev(`!!document.querySelector('.tx-ring[role="img"][aria-label]')`), 'the ring has words for screen readers');
  const ladder = norm(await txt('.tx-ladder'));
  for (const bit of ['Tax-free', '£12,570', '20%', '£17,430']) assert.ok(ladder.includes(bit), `profit split shows ${bit}`);
});

test('Tax calculator: payment timeline with real dates and the January total', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('.tx-when time[datetime="2027-01-31"]')`));
  assert.ok(await ev(`!!document.querySelector('.tx-when time[datetime="2027-07-31"]')`));
  assert.match(norm(await txt('.tx-when')), /£6,798/, 'January = £4,532 bill + £2,266 first payment on account');
});

test('Tax calculator: still no sideways scroll on a phone after the redesign', { skip }, async () => {
  await phone(); await sleep(700);
  assert.ok(await ev(`document.documentElement.scrollWidth<=innerWidth`));
  await desktop();
});

// ---- First view, 18 Dec 2026: a live example preview and example buttons before anything is typed.
test('Tax calculator first view: a live example preview that changes by itself', { skip }, async () => {
  await fresh();
  assert.ok(await ev(`!!document.querySelector('.tx-answer .tx-preview')`), 'a preview card in the empty answer');
  assert.ok(await ev(`!!document.querySelector('.tx-preview .tx-ring svg')`), 'with the ring');
  assert.match(norm(await txt('.tx-preview')), /Example/, 'clearly marked as an example');
  assert.equal(await ev(`document.querySelectorAll('.tx-answer .tx-headline').length`), 0, 'not mistaken for your answer');
  const first = norm(await txt('.tx-preview-num'));
  assert.ok(await wait(`(document.querySelector('.tx-preview-num')?.textContent||'').trim()!==${JSON.stringify(first)}`, 8000), 'the preview moves on to another example');
});

test('Tax calculator first view: example buttons preview on hover and fill the form on click', { skip }, async () => {
  const n = await ev(`[...document.querySelectorAll('.tx-answer button.tx-example')].filter(b=>b.type==='button').length`);
  assert.ok(n >= 4, `${n} example buttons`);
  // Headless Chrome's window never has focus, so focus events don't fire without this.
  await send('Emulation.setFocusEmulationEnabled', { enabled: true });
  await ev(`document.querySelectorAll('.tx-answer button.tx-example')[2].focus()`);
  const label = norm(await ev(`document.querySelectorAll('.tx-answer button.tx-example')[2].dataset.name`));
  assert.ok(await wait(`(document.querySelector('.tx-preview')?.textContent||'').includes(${JSON.stringify(label)})`, 2000), `preview shows ${label} while it has focus`);
  await ev(`document.querySelectorAll('.tx-answer button.tx-example')[1].click()`);
  // £62,000 − £14,000 = £48,000 profit: tax £7,086 + NI £2,125.80 = £9,212
  assert.ok(await wait(`/£9,212/.test(document.querySelector('.tx-answer .tx-headline')?.textContent||'')`), `headline ${await headline()}`);
  assert.match(await ev(`document.querySelector('.tx-tool input[name="turnover"]').value`), /62,?000/);
  assert.equal(await ev(`!!document.querySelector('.tx-preview')`), false, 'the preview gives way to your answer');
});

// ---- Six tax years, 18 Dec 2026: the current year and the five before it.
// Changed 18 Dec 2026 (owner): the two main years as buttons, earlier years in a dropdown (was: six buttons).
test('Tax calculator: two year buttons, earlier years in a dropdown, 2025 to 2026 picked to start', { skip }, async () => {
  await fresh();
  const years = await ev(`[...document.querySelectorAll('.tx-tool input[name="year"]')].map(i=>i.value)`);
  assert.deepEqual(years, ['2026-27', '2025-26'], 'the two main years as buttons');
  assert.equal(await ev(`document.querySelector('.tx-tool input[name="year"]:checked').value`), '2025-26', 'the year being filed now');
  const opts = await ev(`[...document.querySelectorAll('.tx-tool select[name="earlierYear"] option')].map(o=>o.value).filter(Boolean)`);
  assert.deepEqual(opts, ['2024-25', '2023-24', '2022-23', '2021-22'], 'earlier years, newest first');
  assert.ok(await ev(`(()=>{const s=document.querySelector('.tx-tool select[name="earlierYear"]');const l=s.closest('label')||document.querySelector('label[for="'+s.id+'"]');return !!(l&&l.textContent.trim())})()`), 'the dropdown has a label');
  assert.equal(await ev(`document.querySelector('.tx-tool select[name="earlierYear"]').value`), '', 'no earlier year picked yet');
});

test('Tax calculator: an earlier year adds Class 2 and says the dates have passed', { skip }, async () => {
  await type('turnover', '38000');
  await type('expenses', '8000');
  await pickEarlier('2021-22'); // changed 18 Dec: earlier years are in the dropdown now
  assert.ok(await wait(`document.querySelectorAll('.tx-tool input[name="year"]:checked').length===0`), 'the year buttons let go');
  assert.ok(await ev(`!!document.querySelector('.tx-year-more[data-on="true"]')`), 'the dropdown box shows as picked');
  // £3,486 tax + £1,838.88 Class 4 + £158.60 Class 2 = £5,483.48
  assert.ok(await wait(`/£5,483/.test(document.querySelector('.tx-answer .tx-headline')?.textContent||'')`), `headline ${await headline()}`);
  const steps = norm(await txt('.tx-steps'));
  assert.match(steps, /Class 2 National Insurance/);
  assert.match(steps, /£3\.05 a week/);
  assert.match(steps, /9% on £20,432/, 'Class 4 at 9% from £9,568');
  const when = norm(await txt('.tx-when'));
  assert.match(when, /31 January 2023/);
  assert.match(norm(await txt('.tx-when .tx-past')), /passed/i, 'says these dates have passed');
  await choose('year', '2025-26');
  assert.ok(await wait(`!document.querySelector('.tx-when .tx-past')`), 'no such note for 2025 to 2026');
  assert.equal(await ev(`document.querySelector('.tx-tool select[name="earlierYear"]').value`), '', 'the dropdown resets when a button is picked');
  assert.doesNotMatch(norm(await txt('.tx-steps')), /Class 2/);
});

test('Tax calculator: no errors in the browser console', { skip }, async () => {
  assert.deepEqual(errors.filter((e) => !/Download the React DevTools/.test(e)), []);
});
