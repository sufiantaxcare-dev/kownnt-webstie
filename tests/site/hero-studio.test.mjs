// Home hero "studio" design (18 Dec 2026): the owner asked for the laptop and phone design and opening
// animation of dualentry.com's hero. Written before the change. First built dark like theirs; the same day the owner
// asked for the light background and the drawings back, so the background, header and drawings checks were changed.
// Laptop and phone stand on a block; the lid opens, the screen powers on and the phone turns to face you.
// Run: npm run build, then node --test tests/site/hero-studio.test.mjs
// (or SITE_URL=http://localhost:3100 to test the dev server).
// The stage layout (where the laptop, phone and cards sit) is checked in laptop.test.mjs.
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
  const port = 18100 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/herostudio-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
  await open();
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 8000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
async function open(w = W, h = H, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile });
  await send('Page.navigate', { url: PAGE });
  await wait(`!!document.querySelector('#hero .hero-laptop .lscr img') && document.readyState==='complete'`, 30000);
}
// jump every finite animation to its end (the looping ones are left alone)
const settle = () => ev(`(()=>{scrollTo(0,0);for(const a of document.getAnimations()){try{const t=a.effect&&a.effect.getComputedTiming();if(t&&t.endTime!==Infinity)a.finish()}catch(e){}}return true})()`);
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
// read pixels of the page as drawn: screenshot, then decode it in the page with a canvas
async function pixels(points) {
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  return ev(`(async()=>{const im=new Image();im.src='data:image/png;base64,${shot.result.data}';await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);
    return ${JSON.stringify(points)}.map(([px,py])=>[...x.getImageData(Math.max(0,Math.min(im.width-1,Math.round(px))),Math.max(0,Math.min(im.height-1,Math.round(py))),1,1).data].slice(0,3))})()`);
}

test('studio hero: light background with the blue glow, like the rest of the site', { skip }, async () => {
  await settle(); await sleep(300);
  assert.equal(await ev(`document.querySelector('#hero').dataset.v`), 'studio');
  const bg = await ev(`(()=>{const c=getComputedStyle(document.querySelector('#hero'));return{color:c.backgroundColor,image:c.backgroundImage}})()`);
  assert.equal(bg.color, 'rgb(255, 255, 255)');
  assert.match(bg.image, /radial-gradient/, 'a soft blue glow');
  const r = await ev(`(()=>{const b=document.querySelector('#hero').getBoundingClientRect();return{t:b.top,b:b.bottom}})()`);
  assert.ok(r.b <= H + 400, 'hero fits roughly on one screen');
  const [hi] = await pixels([[8, r.t + 90]]);
  assert.ok(lum(hi) > 0.8, `hero background is light, got rgb(${hi})`);
  assert.equal(await ev(`document.querySelector('.hdr').dataset.dark`), 'false', 'header keeps its normal light look over the hero');
});

test('studio hero: every line of text is easy to read on the background (4.5:1 or more)', { skip }, async () => {
  await settle(); await sleep(400);
  const items = await ev(`[...document.querySelectorAll('#hero .hero-copy h1, #hero .hero-copy .lead, #hero .hero-copy .ticks li, #hero .hero-copy .mute')].map(e=>{const b=e.getBoundingClientRect();return{name:e.tagName+'.'+e.className,c:getComputedStyle(e).color,x:b.left-10,y:b.top+b.height/2,y2:b.top+4}})`);
  assert.ok(items.length >= 5, 'heading, lead and ticks found');
  const px = await pixels(items.flatMap((i) => [[i.x, i.y], [i.x, i.y2]]));
  const bad = [];
  items.forEach((it, k) => {
    const c = it.c.match(/[\d.]+/g).slice(0, 3).map(Number);
    for (const bgc of [px[2 * k], px[2 * k + 1]]) { const r = ratio(c, bgc); if (r < 4.5) bad.push(`${it.name}: ${r.toFixed(2)} (text ${it.c} on rgb(${bgc}))`); }
  });
  assert.deepEqual(bad, []);
  const btn = await ev(`(()=>{const c=getComputedStyle(document.querySelector('#hero .btn-primary'));return[c.color,c.backgroundColor]})()`);
  const [fg, bgc] = btn.map((s) => s.match(/[\d.]+/g).slice(0, 3).map(Number));
  assert.ok(ratio(fg, bgc) >= 4.5, `main button readable, got ${ratio(fg, bgc).toFixed(2)}`);
});

test('studio hero: a block (plinth) under the devices, with a lit top face, fading out at the bottom', { skip }, async () => {
  await settle();
  const p = await ev(`(()=>{const e=document.querySelector('#hero .hero-plinth');if(!e)return null;const c=getComputedStyle(e),t=getComputedStyle(e,'::before');return{aria:e.getAttribute('aria-hidden'),mask:c.maskImage||c.webkitMaskImage,top:t.content!=='none',topBg:t.backgroundImage+' '+t.backgroundColor}})()`);
  assert.ok(p, 'plinth present');
  assert.equal(p.aria, 'true', 'decoration is hidden from screen readers');
  assert.match(p.mask, /gradient/, 'plinth fades out at the bottom');
  assert.ok(p.top, 'plinth has a top face');
});

test('studio hero: opening animation - camera eases in, lid opens from closed, screen powers on, phone turns to face you', { skip }, async () => {
  await open(); // fresh load, animations still running or just done
  const a = await ev(`(()=>{const find=(sel)=>{const el=document.querySelector(sel);return el?el.getAnimations().filter(x=>x.effect&&x.effect.getKeyframes).map(x=>({name:x.animationName,delay:x.effect.getTiming().delay,dur:x.effect.getTiming().duration,k:x.effect.getKeyframes().map(f=>({t:f.transform,f:f.filter,o:f.opacity}))})):[]};
    return{scene:find('#hero .hero-scene'),lid:find('#hero .hero-laptop .lid'),scr:find('#hero .hero-laptop .lscr'),phone:find('#hero .hero-phone .iphone'),phoneScr:find('#hero .hero-phone .scr')}})()`);
  const first = (list, key) => list.map((x) => x.k[0]?.[key] || '').join(' ');
  const last = (list, key) => list.map((x) => x.k[x.k.length - 1]?.[key] || '').join(' ');
  assert.ok(a.scene.length >= 1 && /scale/.test(first(a.scene, 't')), `camera move on the scene: ${JSON.stringify(a.scene)}`);
  assert.match(first(a.lid, 't'), /rotateX\(-(7\d|8\d|90)deg\)/, `lid starts closed: ${first(a.lid, 't')}`);
  assert.match(last(a.lid, 't'), /none|rotateX\(0(deg)?\)/, 'lid ends open');
  assert.match(first(a.scr, 'f'), /brightness\(0(\.\d+)?\)/, `screen starts off: ${first(a.scr, 'f')}`);
  assert.match(first(a.scr, 'f'), /blur/, 'screen comes up out of a blur');
  assert.match(first(a.phone, 't'), /rotateY\(-?([4-8]\d)deg\)/, `phone starts turned away: ${first(a.phone, 't')}`);
  assert.ok(a.phoneScr.length >= 1 && /brightness\(0/.test(first(a.phoneScr, 'f')), 'phone screen lights up');
  const total = [...a.scene, ...a.lid, ...a.scr, ...a.phone].map((x) => x.delay + x.dur);
  assert.ok(Math.max(...total) <= 3600, `whole opening done within 3.6s, got ${Math.max(...total)}ms`);
  await sleep(3800);
  const end = await ev(`(()=>{const m=(s)=>getComputedStyle(document.querySelector(s));return{lid:m('#hero .hero-laptop .lid').transform,scr:m('#hero .hero-laptop .lscr').filter,ph:m('#hero .hero-phone .iphone').transform}})()`);
  const flat = (t) => t === 'none' || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(t) || /^matrix3d\(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1\)$/.test(t);
  assert.ok(flat(end.lid), `lid open at the end: ${end.lid}`);
  assert.match(end.scr, /none|brightness\(1\)/, `screen on at the end: ${end.scr}`);
});

test('studio hero: the two cards float in after the devices have landed', { skip }, async () => {
  const d = await ev(`[...document.querySelectorAll('#hero .chip-a .chip, #hero .chip-b .chip')].map(c=>parseFloat(getComputedStyle(c).transitionDelay))`);
  assert.equal(d.length, 2);
  for (const s of d) assert.ok(s >= 2, `card waits for the devices (delay ${s}s)`);
});

test('studio hero: the background drawings (ribbon, receipt, coin) are back, behind the devices and the words', { skip }, async () => {
  await settle();
  const d = await ev(`(()=>{const q=(s)=>document.querySelector(s);const shown=(s)=>{const e=q(s);return !!e&&getComputedStyle(e).display!=='none'};
    const h=q('#h-hero').getBoundingClientRect(),top=document.elementFromPoint(h.left+h.width/2,h.top+h.height/2);
    const pick=(e)=>{const b=e.getBoundingClientRect();return[b.left,b.top,b.right,b.bottom]};
    const hit=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
    const words=['#h-hero','#hero .lead','#hero .cta-row','#hero .ticks'].map(s=>pick(q(s)));
    return{deco:q('#hero .deco')?.getAttribute('aria-hidden'),ribbon:shown('#hero .deco .ribbon'),receipt:shown('#hero .deco .m-receipt'),coin:shown('#hero .deco .m-coin'),photo:shown('#hero .hero-photo'),
      onTop:!!top&&!!top.closest('#h-hero'),clash:['#hero .deco .m-receipt','#hero .deco .m-coin'].filter(s=>words.some(w=>hit(pick(q(s)),w)))}})()`);
  assert.equal(d.deco, 'true', 'drawings hidden from screen readers');
  assert.ok(d.ribbon && d.receipt && d.coin, 'ribbon, receipt and coin shown');
  assert.equal(d.photo, false, 'no photo competing with the devices');
  assert.ok(d.onTop, 'the headline is on top');
  assert.deepEqual(d.clash, [], 'drawings stay clear of the words');
});

test('studio hero, reduced motion: everything in its final place, nothing moves', { skip }, async () => {
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await open(); await sleep(400);
  const r = await ev(`(()=>{const q=(s)=>document.querySelector(s);const n=['#hero .hero-scene','#hero .hero-laptop .lid','#hero .hero-laptop .lscr','#hero .hero-phone .iphone'].map(s=>q(s).getAnimations().length);
    return{n,lid:getComputedStyle(q('#hero .hero-laptop .lid')).transform,scr:getComputedStyle(q('#hero .hero-laptop .lscr')).filter}})()`);
  assert.deepEqual(r.n, [0, 0, 0, 0], 'no opening animation');
  assert.equal(r.lid, 'none');
  assert.equal(r.scr, 'none');
  await send('Emulation.setEmulatedMedia', { features: [] });
});

test('studio hero on a phone: words first, then the laptop and phone on their block, all on screen', { skip }, async () => {
  await open(390, 844, true); await settle(); await sleep(400);
  const m = await ev(`(()=>{const r=(s)=>{const b=document.querySelector(s).getBoundingClientRect();return{l:b.left,r:b.right,t:b.top,b:b.bottom}};
    scrollTo(200,0);const sx=scrollX;scrollTo(0,0);
    return{copy:r('#hero .hero-copy'),lid:r('#hero .hero-laptop .lid'),phone:r('#hero .hero-phone .iphone'),plinth:r('#hero .hero-plinth'),sx,vw:innerWidth}})()`);
  assert.ok(m.lid.t >= m.copy.b - 4, 'devices come after the words');
  for (const k of ['lid', 'phone']) assert.ok(m[k].l >= -1 && m[k].r <= m.vw + 1, `${k} on screen: ${m[k].l.toFixed(0)}..${m[k].r.toFixed(0)}`);
  assert.ok(m.plinth.r > m.plinth.l, 'block shows on phones too');
  assert.equal(m.sx, 0, 'no sideways scroll');
  await open();
});

test('studio hero: no script errors', { skip }, async () => {
  assert.deepEqual(errors.filter((e) => !/favicon|Failed to load resource/.test(e)), []);
});
