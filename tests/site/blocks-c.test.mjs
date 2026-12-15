// Group C blocks (15 Dec 2026, docs/PAGES_REDESIGN_PLAN_V2.md Phase 1): AccountantChat, TrustCards, PlanCards, FaqExplorer,
// shown on /design/blocks. Run: npm run build, then node --test --test-concurrency=1 tests/site/blocks-c.test.mjs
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
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 4000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const go = async (url, w = W, h = H, mobile = false) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile }); await send('Page.navigate', { url }); await sleep(2200); };
const ROOT = PAGE.replace(/\/$/, '');
const URL = ROOT + '/design/blocks';
const see = (sel) => ev(`document.querySelector('${sel}')?.scrollIntoView({block:'center'})`);
const txt = (sel) => ev(`document.querySelector('${sel}')?.textContent.replace(/\\s+/g,' ').trim()`);
const click = (sel) => ev(`document.querySelector('${sel}')?.click()`);

test('Gallery shows every group C block, the plans and trust cards twice', { skip }, async () => {
  await go(URL);
  assert.equal(await ev(`document.querySelectorAll('.bk-chat').length>=1`), true, 'chat');
  assert.equal(await ev(`document.querySelectorAll('.bk-trust').length`), 2, 'full and subset trust cards');
  assert.equal(await ev(`document.querySelectorAll('.bk-plans').length`), 2, 'full and short plans');
  assert.equal(await ev(`document.querySelectorAll('.bk-faq').length>=1`), true, 'faq');
  assert.match(await txt('.bk-chat .bk-sample'), /Sample/, 'chat is labelled as a sample');
});

test('Chat plays, the category flips, the owner resolves it, and replay starts again', { skip }, async () => {
  await see('.bk-chat .share');
  assert.ok(await wait(`document.querySelector('.bk-chat .share').dataset.st==='8'`, 9000), 'chat reaches the thanks step');
  assert.equal(await txt('.bk-chat .cat'), 'Sundry Expenses');
  assert.equal(await ev(`document.querySelector('.bk-chat .cat').classList.contains('ok')`), true);
  assert.equal(await ev(`document.querySelector('.bk-chat .audit').classList.contains('in')`), true, 'audit line shows');
  await click('.bk-chat .quick button');
  assert.ok(await wait(`document.querySelector('.bk-chat .share').dataset.st==='9'`), 'resolved');
  assert.equal(await ev(`document.querySelector('.bk-chat .res').classList.contains('in')`), true);
  assert.equal(await ev(`document.querySelector('.bk-chat .msg.me').classList.contains('in')`), true, 'thanks message sent');
  await click('.bk-chat .sh-replay');
  assert.ok(await wait(`+document.querySelector('.bk-chat .share').dataset.st<6`, 2000), 'replay rewinds');
  assert.equal(await txt('.bk-chat .cat'), 'Needs a category');
  assert.ok(await wait(`document.querySelector('.bk-chat .share').dataset.st==='8'`, 9000), 'replay plays through');
});

test('Chat: You / Your accountant switch changes who is signed in', { skip }, async () => {
  await click('.bk-chat .sh-tabs [data-role="acct"]');
  assert.ok(await wait(`document.querySelector('.bk-chat .share').dataset.role==='acct'`), 'role switched');
  assert.match(await txt('.bk-chat .who'), /your accountant/);
  assert.match(await txt('.bk-chat .pt'), /Jordan is here/);
  assert.equal(await ev(`document.querySelector('.bk-chat .sh-tabs [data-role="acct"]').getAttribute('aria-pressed')`), 'true');
  await click('.bk-chat .sh-tabs [data-role="owner"]');
  assert.match(await txt('.bk-chat .who'), /Jordan, the owner/);
});

test('Trust: encryption scrambles to what is stored and back', { skip }, async () => {
  await see('.bk-trust .fx-enc');
  assert.ok(await wait(`document.querySelector('.bk-trust .fx-enc').dataset.state==='cipher'`, 4000), 'switches to stored form when seen');
  assert.ok(await wait(`/^x7Qm/.test(document.querySelector('.bk-trust .fx-enc .fx-val').textContent)`, 3000), 'shows cipher text');
  await click('.bk-trust .fx-enc .fx-btn');
  assert.ok(await wait(`document.querySelector('.bk-trust .fx-enc .fx-val').textContent==='Supplier Bill Run −£120.00'`, 3000), 'back to plain');
  assert.equal(await ev(`document.querySelector('.bk-trust .fx-enc').dataset.state`), 'plain');
});

test('Trust: read-only bank blocks "move money"', { skip }, async () => {
  await see('.bk-trust .fx-bank');
  await click('.bk-trust .fx-bank .fx-try');
  assert.ok(await wait(`document.querySelector('.bk-trust .fx-bank').dataset.tried==='true'`), 'blocked');
  assert.match(await txt('.bk-trust .fx-bank .fx-try'), /Try again/);
  assert.match(await txt('.bk-trust .fx-bank .fx-msg'), /read-only/);
});

test('Trust: two-step code types in and the ring counts down', { skip }, async () => {
  await see('.bk-trust .fx-otp');
  assert.ok(await wait(`/^\\d+s$/.test(document.querySelector('.bk-trust .fx-otp .fx-left').textContent.trim())`), 'seconds left shown');
  await click('.bk-trust .fx-otp .fx-btn');
  assert.ok(await wait(`document.querySelector('.bk-trust .fx-otp').dataset.state==='in'`, 4000), 'signed in');
  assert.equal(await ev(`[...document.querySelectorAll('.bk-trust .fx-otp .otp i')].every(i=>/^\\d$/.test(i.textContent))`), true, 'six digits');
  await click('.bk-trust .fx-otp .fx-btn');
  assert.ok(await wait(`document.querySelector('.bk-trust .fx-otp').dataset.state==='out'`), 'start again');
});

test('Trust: audit trail adds a new entry and flags an edit', { skip }, async () => {
  await see('.bk-trust .fx-audit');
  assert.ok(await wait(`!!document.querySelector('.bk-trust .fx-audit li.new')`, 4000), 'new entry arrives');
  await click('.bk-trust .fx-audit .fx-btn');
  assert.ok(await wait(`document.querySelector('.bk-trust .fx-audit').dataset.edit==='true'`), 'edited');
  assert.equal(await ev(`!!document.querySelector('.bk-trust .fx-audit li.flag .fl')`), true, 'flagged');
  await click('.bk-trust .fx-audit .fx-btn');
  assert.ok(await wait(`!document.querySelector('.bk-trust .fx-audit li.flag')`), 'undo');
});

test('Trust: a subset shows only the cards asked for', { skip }, async () => {
  const n = await ev(`document.querySelectorAll('.bk-trust')[1].querySelectorAll('.fact').length`);
  assert.equal(n, 2);
});

test('Plans: businesses stepper adds up with VAT; firm slider gives the partner price and saving', { skip }, async () => {
  await see('.bk-plans .stepper');
  const P = `document.querySelectorAll('.bk-plans')[0]`;
  assert.equal(await ev(`${P}.querySelector('.stepper button[data-step="-1"]').disabled`), true, 'cannot go below one');
  assert.ok(await wait(`${P}.querySelector('.price b').textContent==='£19'`, 4000), '£19 after count-up');
  await ev(`${P}.querySelector('.stepper button[data-step="1"]').click()`);
  await ev(`${P}.querySelector('.stepper button[data-step="1"]').click()`);
  assert.ok(await wait(`${P}.querySelector('.stepper output').textContent.trim()==='3'`), 'three businesses');
  assert.equal(await ev(`${P}.querySelector('.price b').textContent`), '£57');
  assert.match(await ev(`${P}.querySelector('.bk-gross').textContent`), /£68\.40 a month including VAT/);
  assert.match(await ev(`${P}.querySelector('.price span').textContent`), /for 3 businesses/);
  assert.equal(await ev(`document.querySelectorAll('.bk-plans')[1].querySelector('.stepper output')?.textContent.trim() ?? '1'`), '1', 'second instance untouched');
  await see('.bk-plans .fcalc');
  await sleep(1800);
  await ev(`(()=>{const r=${P}.querySelector('.fcalc input[type=range]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(r,'10');r.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await wait(`/£142\\.50 \\+ VAT a month/.test(${P}.querySelector('.fc-out .bk-firm-net').textContent)`), 'firm pays £142.50');
  assert.match(await ev(`${P}.querySelector('.fc-save').textContent`), /£47\.50/);
  assert.equal(await ev(`${P}.querySelector('.fc-top b').textContent`), '10 clients');
  await ev(`(()=>{const r=${P}.querySelector('.fcalc input[type=range]');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(r,'1');r.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await wait(`${P}.querySelector('.fc-top b').textContent==='1 client'`), 'one client');
  assert.equal(await ev(`${P}.querySelector('.fcalc input').getAttribute('aria-valuetext')`), '1 client');
});

test('Plans: trial runs Today to Day 30, short variant has no firm card', { skip }, async () => {
  const P = `document.querySelectorAll('.bk-plans')[0]`;
  assert.match(await ev(`${P}.querySelector('.trial').textContent`), /Today.*Day 30/);
  assert.equal(await ev(`document.querySelectorAll('.bk-plans')[1].dataset.variant`), 'short');
  assert.equal(await ev(`document.querySelectorAll('.bk-plans')[1].querySelectorAll('.plan.firm').length`), 0);
  await see('.bk-plans .plan.main ul');
  assert.ok(await wait(`[...${P}.querySelectorAll('.plan ul li')].every(l=>l.classList.contains('in'))`, 4000), 'ticks arrive');
});

test('FAQ: questions are in the HTML, with FAQ structured data', { skip }, async () => {
  const html = await (await fetch(URL)).text();
  assert.match(html, /class="bk-faq/);
  assert.match(html, /Are AI suggestions final\?/);
  const ld = await ev(`[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>s.textContent).find(t=>t.includes('FAQPage'))`);
  assert.ok(ld, 'FAQPage JSON-LD');
  assert.match(ld, /Are AI suggestions final\?/);
});

test('FAQ: search highlights and counts, opens the first match, clears', { skip }, async () => {
  const F = `document.querySelector('.bk-faq')`;
  await see('.bk-faq');
  assert.ok(await wait(`[...${F}.querySelectorAll('.fq')].every(d=>d.classList.contains('in'))`, 4000), 'questions arrive');
  await ev(`(()=>{const i=${F}.querySelector('.fsearch input');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,'trial');i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await wait(`${F}.querySelector('.fcount').textContent.trim()==='1 question'`), 'count');
  assert.equal(await ev(`${F}.querySelectorAll('.fq:not(.out)').length`), 1);
  assert.equal(await ev(`${F}.querySelectorAll('mark').length>0`), true, 'highlight');
  assert.equal(await ev(`${F}.querySelector('.fq:not(.out)').dataset.open`), 'true', 'match opens');
  assert.equal(await ev(`${F}.querySelector('.fsearch button').hidden`), false, 'clear button shows');
  await ev(`${F}.querySelector('.fsearch button').click()`);
  assert.ok(await wait(`${F}.querySelectorAll('.fq.out').length===0`), 'cleared');
  await ev(`(()=>{const i=${F}.querySelector('.fsearch input');const set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(i,'zzqx');i.dispatchEvent(new Event('input',{bubbles:true}))})()`);
  assert.ok(await wait(`${F}.querySelector('.fnone').hidden===false`), 'none match');
  await ev(`${F}.querySelector('.fsearch button').click()`);
});

test('FAQ: topic chips filter, one question open at a time, arrow keys move', { skip }, async () => {
  const F = `document.querySelector('.bk-faq')`;
  await ev(`${F}.querySelector('.ftopics button[data-t="billing"]').click()`);
  assert.ok(await wait(`${F}.querySelectorAll('.fq:not(.out)').length===2`), 'two billing questions');
  assert.equal(await ev(`${F}.querySelector('.ftopics button[data-t="billing"]').getAttribute('aria-pressed')`), 'true');
  await ev(`${F}.querySelector('.ftopics button[data-t="all"]').click()`);
  assert.ok(await wait(`${F}.querySelectorAll('.fq.out').length===0`), 'all back');
  const bs = `[...${F}.querySelectorAll('.fq button.fqb')]`;
  await ev(`${bs}[1].click()`);
  await ev(`${bs}[2].click()`);
  assert.ok(await wait(`${F}.querySelectorAll('.fq[data-open="true"]').length===1 && ${F}.querySelectorAll('.fq')[2].dataset.open==='true'`), 'one open');
  assert.equal(await ev(`${bs}[2].getAttribute('aria-expanded')`), 'true');
  assert.match(await ev(`${F}.querySelectorAll('.fq')[2].querySelector('a.fgo').getAttribute('href')`), /^\//, 'related link');
  const key = (k) => ev(`(()=>{document.activeElement.dispatchEvent(new KeyboardEvent('keydown',{key:'${k}',bubbles:true,cancelable:true}))})()`);
  await ev(`${bs}[0].focus()`);
  await key('ArrowDown');
  assert.equal(await ev(`document.activeElement===${bs}[1]`), true, 'down');
  await key('End');
  assert.equal(await ev(`document.activeElement===${bs}.at(-1)`), true, 'end');
  await key('Home');
  assert.equal(await ev(`document.activeElement===${bs}[0]`), true, 'home');
  await key('ArrowUp');
  assert.equal(await ev(`document.activeElement===${bs}[0]`), true, 'stays at top');
});

test('No console errors on the gallery', { skip }, async () => {
  assert.deepEqual(errors, []);
});

test('Reduced motion: every block shows its end state at once', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await go(URL);
  await see('.bk-chat .share');
  assert.ok(await wait(`document.querySelector('.bk-chat .share').dataset.st==='8'`, 1500), 'chat at end');
  await see('.bk-plans .plan.main');
  assert.ok(await wait(`[...document.querySelectorAll('.bk-plans .plan ul li')].every(l=>l.classList.contains('in'))`, 1000), 'plan ticks shown');
  assert.equal(await ev(`document.querySelector('.bk-plans .price b').textContent`), '£19');
  await see('.bk-trust .fx-audit');
  assert.ok(await wait(`!!document.querySelector('.bk-trust .fx-audit li.new')`, 1000), 'audit entry shown');
  assert.ok(await wait(`[...document.querySelectorAll('.bk-faq .fq')].every(d=>d.classList.contains('in'))`, 1000), 'faq shown');
  await send('Emulation.setEmulatedMedia', { features: [] });
});

test('Gallery fits a 390px phone', { skip }, async () => {
  await go(URL, 390, 844, true);
  assert.equal(await ev(`document.documentElement.scrollWidth<=innerWidth+1`), true);
  const wide = await ev(`[...document.querySelectorAll('.bk-chat,.bk-trust,.bk-plans,.bk-faq')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className)`);
  assert.deepEqual(wide, []);
  assert.deepEqual(errors, []);
});
