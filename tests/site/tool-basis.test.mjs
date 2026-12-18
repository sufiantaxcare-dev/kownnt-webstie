// "Before you rely on it" block on the tool pages (18 Dec 2026). The owner asked for it to be more engaging and
// professional. Written before the change. The long paragraph becomes: numbered steps for how the figure is worked
// out, a "Not included" list, source cards with the site each comes from, and a review status badge.
// The facts and every source link stay the same.
// Run: npm run build, then node --test tests/site/tool-basis.test.mjs
// (or SITE_URL=http://localhost:3100 to test the dev server).
import { siteUrl } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';
// page, fewest steps, fewest "not included" items, fewest sources, words that must still be there
const PAGES = [
  ['/tools/tax-calculator', 5, 7, 8, ['£1,000 trading allowance', '£1 for every £2', 'Class 4', 'nearest pound', 'Student loan', 'Marriage Allowance']],
  ['/tools/vat-calculator', 3, 4, 1, ['a sixth at 20%', 'nearest penny', 'Flat Rate Scheme', 'reverse charge']],
  ['/tools/mtd-checker', 2, 3, 1, ['£50,000', '£30,000', '£20,000', 'Partnerships', 'Foreign income']],
];

let proc, ws, send, ev, errors = [];
before(async () => {
  if (!CHROME) return;
  const port = 18500 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/toolbasis-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
  ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); }
    if (d.method === 'Runtime.exceptionThrown') errors.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  };
  send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send('Runtime.enable');
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 8000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
async function open(path, w = W, h = H, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send('Page.navigate', { url: await siteUrl(path) });
  await wait(`!!document.querySelector('.ct-basis') && document.readyState==='complete'`, 30000);
  await ev(`document.querySelector('.ct-basis').scrollIntoView({block:'center'})`); await sleep(1800);
}
const norm = (s) => s.replace(/\s+/g, ' ').replace(/[’]/g, "'");

for (const [path, steps, outs, srcs, words] of PAGES) {
  test(`${path}: steps, "not included", source cards and review status`, { skip }, async () => {
    await open(path);
    const b = await ev(`(()=>{const q=(s)=>document.querySelector('.ct-basis '+s),a=(s)=>[...document.querySelectorAll('.ct-basis '+s)];
      return{title:q('#basis-title')?.textContent,steps:a('ol.ct-basis-steps > li').length,nums:a('ol.ct-basis-steps > li .ct-step-n').map(e=>e.textContent.trim()),
        outs:a('ul.ct-basis-out > li').length,outIco:a('ul.ct-basis-out > li svg').length,
        srcs:a('a.ct-basis-src').map(e=>({href:e.href,t:e.target,rel:e.rel,host:e.querySelector('.ct-src-host')?.textContent.trim()||'',label:e.querySelector('.ct-src-label')?.textContent.trim()||''})),
        status:q('.ct-basis-status')?.dataset.state,statusText:q('.ct-basis-status')?.textContent,text:document.querySelector('.ct-basis').textContent}})()`);
    assert.equal(b.title, 'An estimate, not advice');
    assert.ok(b.steps >= steps, `at least ${steps} numbered steps, got ${b.steps}`);
    assert.deepEqual(b.nums, b.nums.map((_, i) => String(i + 1)), 'steps numbered 1, 2, 3...');
    assert.ok(b.outs >= outs, `at least ${outs} "not included" items, got ${b.outs}`);
    assert.equal(b.outIco, b.outs, 'each "not included" item has its icon');
    assert.ok(b.srcs.length >= srcs, `at least ${srcs} source cards, got ${b.srcs.length}`);
    for (const s of b.srcs) {
      assert.match(s.href, /^https:\/\/(www\.)?(gov\.uk|gov\.scot|mygov\.scot)\//, `official source: ${s.href}`);
      assert.equal(s.t, '_blank'); assert.match(s.rel, /noopener/);
      assert.ok(s.host && s.href.includes(s.host.toLowerCase().replace(/^www\./, '')), `card names its site (${s.host}) for ${s.href}`);
      assert.ok(s.label.length > 4, 'card has a title');
    }
    assert.equal(b.status, 'pending', 'not reviewed yet');
    assert.match(b.statusText, /Awaiting review by a qualified accountant/);
    const t = norm(b.text);
    for (const w of words) assert.ok(t.includes(w), `still says "${w}"`);
  });
}

test('the steps draw in one after another, and the pending badge pulses', { skip }, async () => {
  await open('/tools/tax-calculator');
  const m = await ev(`(()=>{const li=[...document.querySelectorAll('.ct-basis-steps > li')];const d=li.map(e=>parseFloat(getComputedStyle(e).transitionDelay)||0);
    const dot=document.querySelector('.ct-basis-status .ct-dot');return{d,on:li.every(e=>e.classList.contains('in')||e.closest('.in')),op:li.map(e=>getComputedStyle(e).opacity),dot:dot?getComputedStyle(dot,'::after').animationName:'none'}})()`);
  assert.ok(m.d.every((x, i) => i === 0 || x > m.d[i - 1]), `each step waits a little longer: ${m.d}`);
  assert.ok(m.op.every((o) => o === '1'), 'steps visible once on screen');
  assert.notEqual(m.dot, 'none', 'pending dot pulses');
});

test('reduced motion: steps show at once, nothing pulses', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await open('/tools/tax-calculator');
  const m = await ev(`(()=>({op:[...document.querySelectorAll('.ct-basis-steps > li')].map(e=>getComputedStyle(e).opacity),dot:getComputedStyle(document.querySelector('.ct-basis-status .ct-dot'),'::after').animationName}))()`);
  assert.ok(m.op.every((o) => o === '1'));
  assert.equal(m.dot, 'none');
  await send('Emulation.setEmulatedMedia', { features: [] });
});

test('desktop: the side panel sits beside the steps; phone: it stacks below, no sideways scroll', { skip }, async () => {
  await open('/tools/tax-calculator');
  const d = await ev(`(()=>{const a=document.querySelector('.ct-basis-copy').getBoundingClientRect(),b=document.querySelector('.ct-basis-meta').getBoundingClientRect();return{side:b.left>=a.right-1}})()`);
  assert.ok(d.side, 'side panel on the right on desktop');
  await open('/tools/tax-calculator', 390, 844, true);
  const p = await ev(`(()=>{const a=document.querySelector('.ct-basis-copy').getBoundingClientRect(),b=document.querySelector('.ct-basis-meta').getBoundingClientRect();scrollBy(300,0);const sx=scrollX;
    const wide=[...document.querySelectorAll('.ct-basis *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length;return{below:b.top>=a.bottom-1,sx,wide}})()`);
  assert.ok(p.below, 'side panel below on a phone');
  assert.equal(p.sx, 0, 'no sideways scroll');
  assert.equal(p.wide, 0, 'nothing in the block runs off the screen');
});

test('no script errors', { skip }, async () => {
  assert.deepEqual(errors, []);
});
