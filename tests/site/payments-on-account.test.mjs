// "Payments on account explained" article (docs/NEW_PAGES_DESIGN.md, section 3). Written before the article, 17 Dec 2026.
// Run: npm run build, then node --test tests/site/payments-on-account.test.mjs (or SITE_URL=http://localhost:3100).
// The payment maths is paymentsOnAccount() in src/lib/tax-estimate.ts, tested in tax-estimate.test.mjs.
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/blog/payments-on-account');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 16600 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/poa-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
  await wait(`document.querySelector('.poa-work input[name="lastBill"]')`, 30000);
  await sleep(1500);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
async function type(name, value) {
  await ev(`(()=>{const el=document.querySelector('.poa-work input[name="${name}"]');el.focus();el.select()})()`);
  if (value === '') await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
  else await send('Input.insertText', { text: value });
  await sleep(150);
}
const result = async () => norm(await txt('.poa-work .poa-result'));

test('Payments on account: a draft article, out of Google, awaiting an accountant', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('meta[name="robots"]')?.content`), 'noindex, follow');
  assert.match(norm(await txt('h1')), /Payments on account/);
  assert.equal(await ev(`document.querySelector('.ct-reviewed')?.dataset.pending`), 'true', 'no checker named yet');
  assert.ok((await ev(`document.querySelectorAll('.ct-inshort li').length`)) >= 4, 'In short box');
  // The key-dates box (existing template) prints short dates such as "31 Jan"; the full date is on each <time>.
  assert.deepEqual(await ev(`[...document.querySelectorAll('.ct-keydates time')].map(t=>t.getAttribute('datetime'))`), ['2027-01-31', '2027-07-31', '2028-01-31']);
});

test('Payments on account: every source is GOV.UK, and the interest rate is linked, not typed in', { skip }, async () => {
  const hrefs = await ev(`[...document.querySelectorAll('.ct-sources a')].map(a=>a.href)`);
  assert.ok(hrefs.length >= 3);
  for (const h of hrefs) assert.match(h, /^https:\/\/www\.gov\.uk\//);
  const prose = norm(await txt('.ct-prose'));
  assert.doesNotMatch(prose, /\d+(\.\d+)?% interest/i, 'no interest rate written into the text');
  assert.ok(await ev(`[...document.querySelectorAll('.ct-prose a')].some(a=>/interest-rates/.test(a.href))`), 'links to HMRC interest rates');
});

test('Payments on account: work out yours, as you type', { skip }, async () => {
  assert.match(await result(), /Enter last year/i);
  await type('lastBill', '5,000');
  assert.ok(await wait(`/£2,500/.test(document.querySelector('.poa-work .poa-result')?.textContent||'')`), await result());
  const r = await result();
  assert.match(r, /31 January 2027/);
  assert.match(r, /31 July 2027/);
  assert.match(norm(await txt('.poa-work [role="status"]')), /£2,500/);
});

test('Payments on account: first year shows the bigger January', { skip }, async () => {
  await ev(`document.querySelector('.poa-work input[name="firstYear"]').click()`);
  assert.ok(await wait(`/£7,500/.test(document.querySelector('.poa-work .poa-result')?.textContent||'')`), 'bill + first payment on 31 January');
  await ev(`document.querySelector('.poa-work input[name="firstYear"]').click()`);
});

test('Payments on account: none when the bill is small or most tax is taken through PAYE', { skip }, async () => {
  await type('lastBill', '900');
  assert.ok(await wait(`/don’t need to make payments on account|don't need to make payments on account/i.test(document.querySelector('.poa-work .poa-result')?.textContent||'')`));
  await type('lastBill', '5000');
  await ev(`document.querySelector('.poa-work input[name="paye"][value="most"]').click()`);
  assert.ok(await wait(`/PAYE/.test(document.querySelector('.poa-work .poa-result')?.textContent||'') && !/£2,500/.test(document.querySelector('.poa-work .poa-result')?.textContent||'')`));
  await ev(`document.querySelector('.poa-work input[name="paye"][value="less"]').click()`);
});

test('Payments on account: the first-January picture has a text version', { skip }, async () => {
  assert.equal(await ev(`document.querySelectorAll('figure.poa-first').length`), 1);
  const cap = norm(await txt('figure.poa-first figcaption'));
  assert.ok(cap.length > 20, 'caption explains it');
  assert.match(norm(await txt('figure.poa-first')), /150%/);
});

test('Payments on account: "Try the tool" card links the tax calculator', { skip }, async () => {
  assert.ok(await ev(`[...document.querySelectorAll('.r4-try a')].some(a=>a.getAttribute('href')==='/tools/tax-calculator')`));
});

test('Payments on account on a phone: no sideways scroll', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await sleep(700);
  assert.ok(await ev(`document.documentElement.scrollWidth<=innerWidth`));
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
});

// ---- More engaging, 18 Dec 2026 (added before the changes were built).
const setRange = (sel, v) => ev(`(()=>{const r=document.querySelector(${JSON.stringify(sel)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(r,${JSON.stringify(String(v))});r.dispatchEvent(new Event('input',{bubbles:true}))})()`);
const labelled = (sel) => ev(`(()=>{const i=document.querySelector(${JSON.stringify(sel)});if(!i)return false;const l=i.closest('label')||document.querySelector('label[for="'+i.id+'"]');return !!(l&&l.textContent.trim())})()`);

test('Do I have to make them? Two quick questions with an instant answer', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('#who-pays .poa-check')`), 'the check sits in "Who has to make them"');
  assert.equal(await ev(`!!document.querySelector('.poa-check input[name="paye"]')`), false, 'the second question waits for the first');
  await ev(`document.querySelector('.poa-check input[name="over1000"][value="no"]').click()`);
  assert.ok(await wait(`/no payments on account/i.test(document.querySelector('.poa-check [role="status"]')?.textContent||'')`), 'bill of £1,000 or less: none');
  await ev(`document.querySelector('.poa-check input[name="over1000"][value="yes"]').click()`);
  assert.ok(await wait(`!!document.querySelector('.poa-check input[name="paye"]')`), 'then asks about PAYE');
  await ev(`document.querySelector('.poa-check input[name="paye"][value="no"]').click()`);
  assert.ok(await wait(`/you.ll make payments on account/i.test(document.querySelector('.poa-check [role="status"]')?.textContent||'')`));
  await ev(`document.querySelector('.poa-check input[name="paye"][value="yes"]').click()`);
  assert.ok(await wait(`/PAYE/.test(document.querySelector('.poa-check [role="status"]')?.textContent||'') && /no payments on account/i.test(document.querySelector('.poa-check [role="status"]')?.textContent||'')`));
});

test('Work it out: example bills, a slider and calendar dates', { skip }, async () => {
  await type('lastBill', '');
  const ex = await ev(`[...document.querySelectorAll('.poa-work button.poa-example')].map(b=>({t:b.type,x:b.textContent.trim()}))`);
  assert.ok(ex.length >= 3, `${ex.length} example bills`);
  assert.ok(ex.every((b) => b.t === 'button'));
  await ev(`[...document.querySelectorAll('.poa-work button.poa-example')].find(b=>/6,000/.test(b.textContent)).click()`);
  assert.ok(await wait(`/£3,000/.test(document.querySelector('.poa-work .poa-result')?.textContent||'')`), await result());
  assert.match(await ev(`document.querySelector('.poa-work input[name="lastBill"]').value`), /6,?000/);
  assert.ok(await labelled('.poa-work input[type="range"][name="lastBillRange"]'), 'a labelled slider');
  await setRange('.poa-work input[name="lastBillRange"]', 10000);
  assert.ok(await wait(`/£5,000/.test(document.querySelector('.poa-work .poa-result')?.textContent||'')`), 'the slider moves the answer');
  assert.ok(await ev(`!!document.querySelector('.poa-work .poa-result time[datetime="2027-01-31"]') && !!document.querySelector('.poa-work .poa-result time[datetime="2027-07-31"]')`), 'calendar dates');
  assert.match(norm(await txt('.poa-work .poa-total')), /£10,000/, 'what goes towards 2026 to 2027 in all');
});

test('First January picture: try your own bill, it is always 150%', { skip }, async () => {
  assert.ok(await labelled('figure.poa-first input[type="range"][name="exampleBill"]'), 'a labelled slider in the picture');
  await setRange('figure.poa-first input[name="exampleBill"]', 10000);
  assert.ok(await wait(`/£15,000/.test(document.querySelector('figure.poa-first')?.textContent||'')`), 'January = £10,000 + £5,000');
  const t = norm(await txt('figure.poa-first'));
  assert.match(t, /150%/);
  assert.match(norm(await txt('figure.poa-first figcaption')), /£10,000/, 'the words follow the slider');
});

test('Payments on account: no errors in the browser console', { skip }, async () => {
  assert.deepEqual(errors.filter((e) => !/Download the React DevTools/.test(e)), []);
});
