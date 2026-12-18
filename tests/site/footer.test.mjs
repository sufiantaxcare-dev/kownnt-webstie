// Footer check (ported to the real site 14 Dec 2026): matches the live site footer layout. Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/footer.test.mjs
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

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 14100 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/foot-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
  let list;
  for (let i = 0; i < 60; i++) { try { list = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (list.length) break; } catch {} await sleep(250); }
  ws = new WebSocket(list.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map();
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } };
  send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  ev = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: PAGE }); await sleep(2500);
  await ev(`document.querySelector('.foot').scrollIntoView({block:'end'})`); await sleep(1500);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const txt = (sel) => ev(`[...document.querySelectorAll(${JSON.stringify(sel)})].map(e=>e.textContent.replace(/\\s+/g,' ').trim())`);

test('Footer: brand line and four link columns', { skip }, async () => {
  assert.match((await txt('.foot .foot-pitch'))[0], /AI bookkeeping, receipts, invoices and VAT for UK small businesses/);
  assert.deepEqual(await txt('.foot .foot-cols h4'), ['Product', 'Solutions', 'Resources', 'Company']);
  assert.equal(await ev(`getComputedStyle(document.querySelector('.foot .foot-cols h4')).textTransform`), 'uppercase');
  assert.deepEqual(await txt('.foot .foot-cols > div:nth-child(1) a'), ['Product tour', 'Pricing', 'Get the app']);
  // Draft pages (sole traders, AI bookkeeping, vs Xero, blog, MTD checker...) stay out of the live build until approved.
  assert.deepEqual(await txt('.foot .foot-cols > div:nth-child(2) a'), ['Accountants']);
  assert.deepEqual(await txt('.foot .foot-cols > div:nth-child(3) a'), ['VAT deadline checker', 'Support']);
  assert.deepEqual(await txt('.foot .foot-cols > div:nth-child(4) a'), ['Contact us', 'Book a demo', 'Tax Care Accountants']);
  const tops = await ev(`[...document.querySelectorAll('.foot .foot-cols h4')].map(h=>Math.round(h.getBoundingClientRect().top))`);
  assert.equal(new Set(tops).size, 1, 'columns side by side on desktop');
});

test('Footer: contact and app strip', { skip }, async () => {
  assert.match((await txt('.foot .foot-strip'))[0], /Questions\? We’re real people\./);
  assert.equal(await ev(`document.querySelector('.foot .foot-mail').getAttribute('href')`), 'mailto:info@kownt.ai');
  assert.match((await txt('.foot .foot-strip'))[0], /Get the app/);
  const stores = await ev(`[...document.querySelectorAll('.foot .foot-store')].map(e=>e.innerText.replace(/\\s+/g,' ').trim())`);
  assert.equal(stores.length, 2);
  assert.match(stores[0], /Coming soon to App Store/);
  assert.match(stores[1], /Coming soon to Google Play/);
  const r = await ev(`(()=>{const s=document.querySelector('.foot .foot-strip').getBoundingClientRect();const a=document.querySelector('.foot .foot-mail').getBoundingClientRect();const b=document.querySelector('.foot .foot-store').getBoundingClientRect();return {sameRow:Math.abs((a.top+a.bottom)/2-(b.top+b.bottom)/2)<8,radius:parseFloat(getComputedStyle(document.querySelector('.foot .foot-strip')).borderTopLeftRadius)}})()`);
  assert.ok(r.sameRow, 'contact and stores share one row on desktop');
  assert.ok(r.radius >= 16, 'rounded card');
});

test('Footer: every link goes to a real page, and the store buttons go to the app page while the apps are coming soon', { skip }, async () => {
  const bad = await ev(`[...document.querySelectorAll('.foot a')].map(a=>a.getAttribute('href')).filter(h=>!h||h==='#')`);
  assert.deepEqual(bad, [], 'no empty or # links');
  assert.deepEqual(await ev(`[...document.querySelectorAll('.foot .foot-store')].map(a=>a.getAttribute('href'))`), ['/app', '/app']);
  assert.equal(await ev(`document.querySelector('.foot .foot-cols a[href="/pricing"]')?.textContent.trim()`), 'Pricing');
  assert.equal(await ev(`document.querySelector('.foot .foot-legal a[href="/privacy"]')?.textContent.trim()`), 'Privacy policy');
});

test('Footer: bottom bar, legal links, company details and trust points', { skip }, async () => {
  assert.match((await txt('.foot .foot-bar'))[0], /© 2026 Tax Care Certified Accountants Limited/);
  assert.deepEqual(await txt('.foot .foot-legal a'), ['Privacy policy', 'Terms of service', 'How we use your email', 'Security']);
  assert.equal(await ev(`document.querySelector('.foot .foot-top').getAttribute('href')`), '#top');
  assert.match((await txt('.foot .foot-fine p'))[0], /company number 11409294\. Registered address: 21st Floor, Alpha Tower, Suffolk Street Queensway, Birmingham, B1 1TT\./);
  assert.deepEqual(await txt('.foot .foot-trust li'), ['UK GDPR', 'Encrypted data', 'Read-only bank access']);
});

test('Footer: giant faint wordmark sits behind, hidden from screen readers', { skip }, async () => {
  const w = await ev(`(()=>{const e=document.querySelector('.foot .foot-word');if(!e)return null;const s=getComputedStyle(e);return {hidden:e.getAttribute('aria-hidden'),text:e.textContent.trim(),pe:s.pointerEvents,size:parseFloat(s.fontSize)}})()`);
  assert.ok(w, 'wordmark exists');
  assert.equal(w.hidden, 'true');
  assert.equal(w.text, 'kownt.ai');
  assert.equal(w.pe, 'none');
  assert.ok(w.size > 200, 'big');
});

// 18 Dec 2026: the owner asked for a light footer (added before the change).
test('Footer: light background with dark, readable text', { skip }, async () => {
  const r = await ev(`(()=>{
    const rgb=c=>c.match(/[\\d.]+/g).slice(0,3).map(Number);
    const lum=c=>{const v=rgb(c).map(x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
    const ratio=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)};
    const f=document.querySelector('.foot'); const bg=getComputedStyle(f).backgroundColor;
    const sels=['.foot-pitch','.foot-cols h4','.foot-cols a','.foot-strip-t','.foot-mail','.foot-legal a','.foot-bar p','.foot-fine p','.foot-trust li','.foot-top','.foot .wm','.foot-store'];
    const under=e=>{while(e){const c=getComputedStyle(e).backgroundColor;if(!/rgba\\(0, 0, 0, 0\\)|transparent/.test(c)&&!/, 0\\.[0-8]\\d*\\)$/.test(c))return c;e=e.parentElement}return bg};
    const low=sels.map(s=>{const e=f.querySelector(s);return [s,e?ratio(getComputedStyle(e).color,under(e)):0]}).filter(([,r])=>r<4.5).map(([s,r])=>s+' '+r.toFixed(2));
    return {bgLum:lum(bg),low};
  })()`);
  assert.ok(r.bgLum > 0.8, `light background (luminance ${r.bgLum.toFixed(2)})`);
  assert.deepEqual(r.low, [], 'every bit of text at least 4.5:1 against the footer');
});

// 18 Dec 2026: the owner asked for background drawings in the footer, like the home page (added before the change).
test('Footer: background drawings and ribbon behind the content, decorative only', { skip }, async () => {
  const r = await ev(`(()=>{const f=document.querySelector('.foot');const d=f.querySelector(':scope > .pm-deco');if(!d)return null;
    const ds=getComputedStyle(d);const w=getComputedStyle(f.querySelector(':scope > .wrap'));
    return {ribbon:!!d.querySelector('.pm-ribbon'),drawings:d.querySelectorAll('svg:not(.pm-ribbon)').length,hidden:d.getAttribute('aria-hidden'),pe:ds.pointerEvents,behind:(+ds.zIndex||0)<(+w.zIndex||0)}})()`);
  assert.ok(r, 'drawings layer in the footer');
  assert.ok(r.ribbon, 'the flowing ribbon');
  assert.ok(r.drawings >= 2, `${r.drawings} line drawings`);
  assert.equal(r.hidden, 'true', 'hidden from screen readers');
  assert.equal(r.pe, 'none', 'never in the way of a click');
  assert.ok(r.behind, 'sits behind the links');
});

test('Footer: phone layout fits with no sideways scroll', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await sleep(600);
  const r = await ev(`(()=>{const f=document.querySelector('.foot');const over=[...f.querySelectorAll('*')].filter(e=>!e.closest('.foot-word, .pm-deco')&&e.getBoundingClientRect().right>391).map(e=>e.className);const hs=[...f.querySelectorAll('.foot-cols h4')].map(h=>Math.round(h.getBoundingClientRect().left));return {over,cols:new Set(hs).size,wide:(scrollTo(200,scrollY),scrollX)}})()`);
  // 18 Dec 2026: the background drawings are clipped like the wordmark, so they are skipped above; this checks the page itself never scrolls sideways (it tries to, and must stay at 0).
  assert.equal(r.wide, 0, `page scrolled ${r.wide}px sideways`);
  assert.deepEqual(r.over, [], 'nothing past the right edge');
  assert.equal(r.cols, 2, 'two columns of links on a phone');
});
