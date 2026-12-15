// Every page on the new design (stage 2, 14 Dec 2026): new header and footer, none of the old dark
// k-* styles, one visible heading, content kept, sections reveal, nothing too wide on a phone.
// Run: npm run build, then node --test tests/site/pages.test.mjs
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
// [path, the page's main heading (kept word for word), a line of body text that must survive the move]
const PAGES = [
  ['/pricing', 'One simple price. Every feature.', 'Is VAT included?'],
  ['/product', 'Everything your books need. Nothing they do not.', null],
  ['/app', 'kownt.ai in your pocket', null],
  ['/accountants', 'kownt.ai for accountants and bookkeepers', null],
  ['/support', 'Support', null],
  ['/resources', 'Tools and answers for UK business finances.', null],
  ['/privacy', 'Privacy policy', 'Limited Use requirements'],
  ['/terms', 'Terms of service', null],
  ['/about', 'Made by accountants, for the people we work with.', null],
  ['/contact', 'Talk to us. We reply Monday to Friday.', null],
  ['/blog', 'UK tax and bookkeeping, in plain English.', null],
  ['/blog/self-assessment-deadline', 'Self Assessment deadline: what to do before 31 January', null],
  ['/compare/xero', 'kownt.ai vs Xero. An honest look.', null],
  ['/features/ai-bookkeeping', 'Your bank lines, sorted before you look.', null],
  ['/sole-traders', 'Do the work you’re good at. We’ll keep the books.', null],
  ['/switch', 'Moving is easier than you think.', null],
  ['/tools/mtd-checker', 'When does Making Tax Digital start for you?', null],
  ['/no-such-page', 'We couldn’t find that page', null],
];

const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();

for (const [p, h1, keep] of PAGES) {
  test(`${p}: on the new design`, { skip }, async () => {
    errors.length = 0;
    await go(ROOT + p);
    assert.ok(await ev(`!!document.querySelector('.v2 .hdr') && !!document.querySelector('.v2 .foot')`), 'new header and footer');
    assert.equal(await ev(`[...document.querySelectorAll('body [class]')].filter(e=>[...e.classList].some(c=>/^k-/.test(c))).map(e=>e.className).slice(0,5).join(' | ')`), '', 'no old k-* classes left');
    assert.equal(await ev(`getComputedStyle(document.body).backgroundColor`), 'rgb(255, 255, 255)');
    assert.equal(await ev(`document.querySelectorAll('h1').length`), 1, 'one main heading');
    assert.equal(norm(await ev(`document.querySelector('h1').textContent`)), h1);
    assert.ok(await wait(`+getComputedStyle(document.querySelector('h1')).opacity > 0.99`), 'heading visible');
    if (keep) assert.ok(await ev(`document.body.textContent.includes(${JSON.stringify(keep)})`), `still says "${keep}"`);
    // Scroll through: every reveal block must end up shown.
    const hgt = await ev(`document.documentElement.scrollHeight`);
    for (let y = 0; y < hgt; y += 450) { await ev(`window.scrollTo(0, ${y})`); await sleep(110); }
    await ev(`window.scrollTo(0, document.documentElement.scrollHeight)`); await sleep(400);
    assert.equal(await wait(`document.querySelectorAll('.js [data-rv]:not(.in)').length === 0`) , true, 'all sections revealed');
    assert.deepEqual(errors, [], 'no script errors');
  });
  test(`${p}: fits a phone`, { skip }, async () => {
    await go(ROOT + p, 390, 844, true);
    assert.equal(await ev(`document.documentElement.scrollWidth <= innerWidth + 1`), true, `scrollWidth ${await ev('document.documentElement.scrollWidth')}`);
    const wide = await ev(`[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'&&!e.closest('[data-clip],.deco,pre,table,.tblwrap')}).slice(0,4).map(e=>e.tagName+'.'+e.className)`);
    assert.deepEqual(wide, [], 'nothing pokes out to the right');
  });
}
