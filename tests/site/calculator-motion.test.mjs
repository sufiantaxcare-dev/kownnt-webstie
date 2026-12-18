// Pricing calculators and the VAT deadline checker: numbers animate when they change, like the tax calculator.
// Written before the change, 18 Dec 2026. Run: SITE_URL=http://localhost:3100 node --test tests/site/calculator-motion.test.mjs
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PRICING = await siteUrl('/pricing');
const RESOURCES = await siteUrl('/resources');
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 17100 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/calcmotion-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

async function desktop() { await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false }); }
async function phone() { await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); }
const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const txt = (sel) => ev(`(document.querySelector(${JSON.stringify(sel)})||{}).textContent||''`);
const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const anim = (sel) => ev(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});return e?getComputedStyle(e).animationName:'missing'})()`);
const moving = (a) => a && a !== 'none' && a !== 'missing';
async function go(url, ready) { await send('Page.navigate', { url }); await wait(`!!(${ready})`, 30000); await sleep(1500); }
const reduce = (on) => send('Emulation.setEmulatedMedia', { features: on ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : [] });

test('Pricing: the business count and the monthly total pop when you press +', { skip }, async () => {
  await go(PRICING, `document.querySelector('#ppCalc button[data-step="1"]')`);
  await ev(`document.querySelector('#ppCalc').scrollIntoView({block:'center'})`); await sleep(600);
  await ev(`document.querySelector('#ppCalc button[data-step="1"]').click()`); await sleep(100);
  for (const sel of ['#ppCalc .pp-total', '#ppCalc .pp-count']) assert.ok(moving(await anim(sel)), `${sel} pops (${await anim(sel)})`);
  assert.match(await ev(`document.querySelector('#ppCalc .pp-count').textContent`), /2/);
});

test('Pricing: the firm total and the saving pop when you move the slider', { skip }, async () => {
  await ev(`(()=>{const r=document.querySelector('#ppFirm input[type="range"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(r,'12');r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))})()`);
  await sleep(100);
  for (const sel of ['#ppFirm .pp-firm-net', '#ppFirm .pp-firm-save b']) assert.ok(moving(await anim(sel)), `${sel} pops (${await anim(sel)})`);
});

test('Pricing with reduced motion: the numbers just change', { skip }, async () => {
  await reduce(true); await sleep(300);
  for (const sel of ['#ppCalc .pp-total', '#ppCalc .pp-count', '#ppFirm .pp-firm-net', '#ppFirm .pp-firm-save b']) assert.equal(await anim(sel), 'none', sel);
  await reduce(false);
});

test('VAT deadline checker: the date and the days to go pop when you change your quarter', { skip }, async () => {
  await go(RESOURCES, `document.querySelector('.rs-vat .rs-vat-date')`);
  await ev(`document.querySelector('#vat-deadlines').scrollIntoView({block:'start'})`); await sleep(600);
  await ev(`document.querySelectorAll('.rs-vat input[name="vat-pattern"]')[1].click()`); await sleep(100);
  for (const sel of ['.rs-vat .rs-vat-date', '.rs-vat .rs-vat-count']) assert.ok(moving(await anim(sel)), `${sel} pops (${await anim(sel)})`);
});

test('VAT deadline checker with reduced motion: nothing moves', { skip }, async () => {
  await reduce(true); await sleep(300);
  for (const sel of ['.rs-vat .rs-vat-date', '.rs-vat .rs-vat-count']) assert.equal(await anim(sel), 'none', sel);
  await reduce(false);
});
