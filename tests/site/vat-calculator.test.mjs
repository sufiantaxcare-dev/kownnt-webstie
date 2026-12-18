// VAT calculator page (docs/MARKETING_PAGES_PLAN.md, free tools). Written before the page, 18 Dec 2026.
// Run: npm run build, then node --test tests/site/vat-calculator.test.mjs
// (or SITE_URL=http://localhost:3100 to test the dev server).
// The figures come from src/lib/vat.ts, whose own tests (vat.test.mjs) check the maths.
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/tools/vat-calculator');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 16600 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/vatcalc-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
  await wait(`!!document.querySelector('.vc-tool input[name="amount"]')`, 30000);
  await sleep(1500); // let the page settle (hydration) before typing
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

async function desktop() { await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); }
async function phone() { await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); }
const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
/** Types like a keyboard: focus, select all, insert. */
async function type(value) {
  await ev(`(()=>{const el=document.querySelector('.vc-tool input[name="amount"]');el.focus();el.select()})()`);
  if (value === '') await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Delete', code: 'Delete', windowsVirtualKeyCode: 46 });
  else await send('Input.insertText', { text: value });
  await sleep(120);
}
const choose = (group, value) => ev(`document.querySelector('.vc-tool input[name="${group}"][value="${value}"]').click()`);
const stats = async () => norm(await txt('.vc-answer .tx-stats'));

test('VAT calculator: a draft, kept out of Google, with a clear title', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('meta[name="robots"]')?.content`), 'noindex, follow');
  assert.match(await ev('document.title'), /VAT calculator/i);
  assert.match(norm(await txt('h1')), /VAT calculator/i);
});

test('VAT calculator: the tool is in the first screen, every field has a visible label, no Calculate button', { skip }, async () => {
  const top = await ev(`document.querySelector('.vc-tool input[name="amount"]').getBoundingClientRect().top`);
  assert.ok(top < H, `amount field starts at ${Math.round(top)}px, inside the first screen`);
  const unlabelled = await ev(`[...document.querySelectorAll('.vc-tool input')].filter(i=>{const l=i.closest('label')||document.querySelector('label[for="'+i.id+'"]');return !l||!l.textContent.trim()}).length`);
  assert.equal(unlabelled, 0, 'no field without a label');
  assert.equal(await ev(`document.querySelector('.vc-tool input[name="amount"]').inputMode`), 'decimal', 'number keypad on phones');
  assert.equal(await ev(`document.querySelectorAll('.vc-tool button[type="submit"]').length`), 0, 'it works as you type');
});

test('VAT calculator: add VAT and 20% are picked to start, with all three rates offered', { skip }, async () => {
  assert.equal(await ev(`document.querySelector('.vc-tool input[name="mode"]:checked')?.value`), 'add');
  assert.equal(await ev(`document.querySelector('.vc-tool input[name="rate"]:checked')?.value`), '20');
  assert.deepEqual(await ev(`[...document.querySelectorAll('.vc-tool input[name="rate"]')].map(i=>i.value)`), ['20', '5', '0']);
});

test('VAT calculator: empty first, then the answer appears as you type', { skip }, async () => {
  assert.match(await txt('.vc-answer'), /Enter an amount/);
  await type('100');
  assert.ok(await wait(`/£120\.00/.test(document.querySelector('.vc-answer .tx-headline')?.textContent||'')`), 'total with VAT');
  const s = await stats();
  for (const bit of ['£100.00', '£20.00', '£120.00']) assert.ok(s.includes(bit), `shows ${bit} in ${s}`);
  assert.match(await txt('.vc-answer [role="status"]'), /£120\.00/, 'one status message for screen readers');
});

test('VAT calculator: taking VAT off changes the label and the answer', { skip }, async () => {
  await choose('mode', 'remove');
  assert.match(norm(await txt('.vc-tool label[for$="-amount"]')), /including VAT/i);
  assert.ok(await wait(`/£83\.33/.test(document.querySelector('.vc-answer .tx-headline')?.textContent||'')`), 'price without VAT');
  const s = await stats();
  for (const bit of ['£83.33', '£16.67', '£100.00']) assert.ok(s.includes(bit), `shows ${bit} in ${s}`);
  assert.match(norm(await txt('.vc-answer')), /1\/6/, 'explains the VAT is a sixth');
});

test('VAT calculator: the 5% and 0% rates', { skip }, async () => {
  await choose('rate', '5');
  assert.ok(await wait(`/£95\.24/.test(document.querySelector('.vc-answer .tx-headline')?.textContent||'')`), '5% off £100');
  assert.ok((await stats()).includes('£4.76'));
  await choose('rate', '0');
  assert.ok(await wait(`/£100\.00/.test(document.querySelector('.vc-answer .tx-headline')?.textContent||'')`));
  assert.match(norm(await txt('.vc-answer')), /zero-rated/i);
  assert.match(norm(await txt('.vc-answer')), /exempt/i, 'says zero-rated is not the same as exempt');
  await choose('rate', '20');
  await choose('mode', 'add');
});

test('VAT calculator: a split bar shows the price and the VAT, with words for screen readers', { skip }, async () => {
  await type('100');
  assert.ok(await wait(`!!document.querySelector('.vc-answer .vc-bar[role="img"]')`));
  assert.match(await ev(`document.querySelector('.vc-bar').getAttribute('aria-label')`), /£100\.00.*£20\.00/);
});

test('VAT calculator: example buttons fill the amount', { skip }, async () => {
  await type('');
  assert.ok(await wait(`!!document.querySelector('.vc-answer button.tx-example')`), 'examples when empty');
  await ev(`document.querySelector('.vc-answer button.tx-example').click()`);
  assert.ok(await wait(`document.querySelector('.vc-tool input[name="amount"]').value!==''`), 'amount filled');
  assert.ok(await wait(`!!document.querySelector('.vc-answer .tx-headline')`), 'answer shown');
});

test('VAT calculator: something that is not an amount says so, gently', { skip }, async () => {
  await type('abc');
  assert.ok(await wait(`document.querySelector('.vc-tool input[name="amount"]').getAttribute('aria-invalid')==='true'`));
  assert.match(await txt('.vc-answer'), /Enter an amount/);
  await type('100');
});

test('VAT calculator: no sideways scroll on a phone', { skip }, async () => {
  await phone(); await sleep(700);
  assert.equal(await ev(`(scrollTo(200,scrollY),scrollX)`), 0);
  await desktop();
});

// ---- More engaging, like the tax calculator, 18 Dec 2026 (added before the change).
const focusOn = () => send('Emulation.setFocusEmulationEnabled', { enabled: true });
test('VAT calculator first view: a live example card that changes by itself, hidden from screen readers', { skip }, async () => {
  await desktop(); await type('');
  assert.ok(await wait(`!!document.querySelector('.vc-answer .vc-preview[aria-hidden="true"] .tx-preview-num')`), 'example card');
  const first = await txt('.vc-preview .tx-preview-num');
  assert.ok(await wait(`document.querySelector('.vc-preview .tx-preview-num')?.textContent!==${JSON.stringify(first)}`, 6000), 'moves on to the next example');
  assert.ok((await ev(`document.querySelectorAll('.vc-preview .tx-preview-dots i').length`)) >= 3, 'dots show where it is');
  assert.ok(await ev(`!!document.querySelector('.vc-preview .vc-bar')`), 'with the split bar');
});

test('VAT calculator first view: example buttons preview on focus and fill the whole form on click', { skip }, async () => {
  await focusOn();
  const btns = await ev(`[...document.querySelectorAll('.vc-answer button.tx-example')].map(b=>b.textContent.replace(/\\s+/g,' ').trim())`);
  assert.ok(btns.length >= 4, `${btns.length} examples`);
  await ev(`document.querySelectorAll('.vc-answer button.tx-example')[2].focus()`);
  assert.ok(await wait(`/£262\.50/.test(document.querySelector('.vc-preview .tx-preview-num')?.textContent||'')`), 'previews £250 plus 5%');
  await ev(`document.querySelectorAll('.vc-answer button.tx-example')[1].click()`);
  assert.ok(await wait(`document.querySelector('.vc-tool input[name="mode"]:checked')?.value==='remove'`), 'mode set');
  assert.equal(await ev(`document.querySelector('.vc-tool input[name="amount"]').value`), '49.99');
  assert.ok(await wait(`/£41\.66/.test(document.querySelector('.vc-answer .tx-headline')?.textContent||'')`), '£49.99 less 20% VAT');
  await choose('mode', 'add'); await choose('rate', '20');
});

test('VAT calculator: a slider under the amount, so you can drag as well as type', { skip }, async () => {
  assert.ok(await ev(`!!document.querySelector('.vc-tool input[type="range"][name="amountRange"]')`));
  assert.ok(await ev(`(()=>{const r=document.querySelector('.vc-tool input[name="amountRange"]');const l=r.closest('label');return !!l&&l.textContent.trim().length>0})()`), 'labelled');
  await ev(`(()=>{const r=document.querySelector('.vc-tool input[name="amountRange"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(r,'500');r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  assert.ok(await wait(`/500/.test(document.querySelector('.vc-tool input[name="amount"]').value)`), 'fills the box');
  assert.ok(await wait(`/£600\.00/.test(document.querySelector('.vc-answer .tx-headline')?.textContent||'')`));
});

test('VAT calculator: the answer pops in and the bar grows', { skip }, async () => {
  const anim = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});return e?getComputedStyle(e).animationName:'missing'})()`);
  for (const sel of ['.vc-answer .tx-headline', '.vc-result .vc-bar>span']) {
    const a = await anim(sel);
    assert.ok(a && a !== 'none' && a !== 'missing', `${sel}: ${a}`);
  }
});

test('VAT calculator on a phone: a bar pinned to the bottom shows the answer until the answer is on screen', { skip }, async () => {
  await phone(); await sleep(600);
  await ev(`scrollTo(0,0)`); await sleep(400);
  assert.ok(await wait(`(()=>{const b=document.querySelector('.vc-pin');if(!b||b.hidden)return false;const r=b.getBoundingClientRect();return getComputedStyle(b).display!=='none'&&r.bottom<=innerHeight+1})()`), 'bar pinned');
  assert.match(norm(await txt('.vc-pin')), /£600\.00/);
  await ev(`document.querySelector('.vc-pin a').click()`); await sleep(900);
  assert.ok(await wait(`document.querySelector('.vc-pin').hidden`, 3000), 'steps aside once the answer is on screen');
  await desktop();
});

test('VAT calculator with reduced motion: the example card stays still and nothing animates', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await sleep(300);
  assert.equal(await ev(`getComputedStyle(document.querySelector('.vc-answer .tx-headline')).animationName`), 'none');
  assert.equal(await ev(`getComputedStyle(document.querySelector('.vc-result .vc-bar>span')).animationName`), 'none');
  await send('Emulation.setEmulatedMedia', { features: [] });
});

test('VAT calculator: no errors in the browser console', { skip }, async () => {
  assert.deepEqual(errors.filter((e) => !/Download the React DevTools/.test(e)), []);
});
