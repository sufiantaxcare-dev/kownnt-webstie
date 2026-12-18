// Realistic laptop check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/laptop.test.mjs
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
// both laptops on the page: the Stage hero and the product tour
const LAPTOPS = ['.hero-laptop', '#laptop'];

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 9900 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/laptop-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const info = (sel) => ev(`(()=>{const L=document.querySelector(${JSON.stringify(sel)});const lid=L.querySelector('.lid'),scr=L.querySelector('.lscr'),base=L.querySelector('.lbase');
  /* layout size, not the on-screen box: the tour lid tilts while it opens on scroll */
  const r=(e)=>({w:e.offsetWidth,h:e.offsetHeight});
  const cs=getComputedStyle,lidS=cs(lid),glare=cs(scr,'::after'),cam=cs(lid,'::before'),hinge=cs(base,'::after');
  return{lid:r(lid),scr:r(scr),base:r(base),lidShadow:lidS.boxShadow,lidBg:lidS.backgroundImage+' '+lidS.backgroundColor,
    glare:glare.content!=='none'&&/gradient/.test(glare.backgroundImage),glareClick:glare.pointerEvents,
    cam:{on:cam.content!=='none',w:parseFloat(cam.width),bg:cam.backgroundImage},
    hinge:hinge.content!=='none',baseBg:cs(base).backgroundImage,baseShadow:cs(base).boxShadow}})()`);

// a light grey (silver aluminium) colour somewhere in the string
const silver = (s) => (s.match(/rgba?\([^)]+\)/g) || []).some((c) => { const [r, g, b] = c.match(/[\d.]+/g).map(Number); return r > 150 && g > 150 && b > 150 && Math.max(r, g, b) - Math.min(r, g, b) < 30; });

for (const sel of LAPTOPS) {
  test(`${sel}: the lid has a thin black bezel and a silver metal edge`, { skip }, async () => {
    const i = await info(sel);
    assert.ok(silver(i.lidShadow) || silver(i.lidBg), `no silver edge on the lid: ${i.lidShadow}`);
    const bezel = (i.lid.w - i.scr.w) / 2;
    assert.ok(bezel > 0 && bezel / i.lid.w <= 0.025, `bezel should be thin like a real laptop, got ${bezel.toFixed(1)}px of ${i.lid.w.toFixed(0)}px`);
  });

  test(`${sel}: the screen has a soft glass reflection that can't be clicked`, { skip }, async () => {
    const i = await info(sel);
    assert.ok(i.glare, 'no reflection layer on the screen');
    assert.equal(i.glareClick, 'none');
  });

  test(`${sel}: the screen is 16:10 like a real laptop, and the whole screenshot fits on it`, { skip }, async () => {
    const i = await info(sel);
    const ratio = i.scr.w / i.scr.h;
    assert.ok(ratio >= 1.55 && ratio <= 1.62, `screen ratio should be about 16:10, got ${ratio.toFixed(2)}`);
    const f = await ev(`(()=>{const s=document.querySelector(${JSON.stringify(sel)}+' .lscr'),img=[...s.querySelectorAll('img')].find(x=>!x.classList.contains('panel'));const c=getComputedStyle(img),sc=getComputedStyle(s);
      const a={width:s.offsetWidth,height:s.offsetHeight},shown=Math.min(a.width/img.naturalWidth,a.height/img.naturalHeight);
      return{fit:c.objectFit,pos:c.objectPosition,mask:c.maskImage||c.webkitMaskImage,shownW:img.naturalWidth*shown/a.width,shownH:img.naturalHeight*shown/a.height,bg:sc.backgroundColor}})()`);
    assert.equal(f.fit, 'contain', 'the whole screenshot should show, nothing cut off');
    assert.match(f.pos, /^50% 0/, 'screenshot sits at the top of the screen');
    assert.ok(f.shownW > 0.99, 'full width of the app is visible');
    assert.ok(f.shownH > 0.8, 'screenshot fills most of the screen height');
    assert.match(f.mask, /gradient/, 'the bottom of the screenshot fades into the screen');
    assert.equal(f.bg, 'rgb(10, 16, 23)', 'the space below matches the app background');
  });

  test(`${sel}: a small camera lens at the top of the bezel`, { skip }, async () => {
    const i = await info(sel);
    assert.ok(i.cam.on && i.cam.w >= 3 && i.cam.w <= 10, `camera lens size ${i.cam.w}`);
    assert.match(i.cam.bg, /radial-gradient/, 'lens should have a glassy highlight');
  });

  test(`${sel}: the base is a thin metal deck, wider than the lid, with a hinge and a shadow`, { skip }, async () => {
    const i = await info(sel);
    const wider = i.base.w / i.lid.w;
    assert.ok(wider >= 1.08 && wider <= 1.2, `base should be a bit wider than the lid, got ${wider.toFixed(2)}`);
    const thin = i.base.h / i.base.w;
    assert.ok(thin >= 0.012 && thin <= 0.03, `base thickness should scale with width, got ${thin.toFixed(4)}`);
    assert.ok(silver(i.baseBg), 'base should look like aluminium');
    assert.ok(i.hinge, 'no hinge between lid and base');
    assert.notEqual(i.baseShadow, 'none', 'no shadow under the laptop');
  });
}

// Hero layout. Changed 18 Dec 2026: the owner asked for dualentry.com's hero look, so the laptop no longer
// sits centred under the words; the words are on the left and the laptop and phone stand on a block (plinth)
// on the right. The checks are the same kinds as before: where the laptop sits, the phone standing in front
// of its corner at a real-life size on the same floor, and two cards that don't cover the phone or the words.
const stage = () => ev(`(()=>{scrollTo(0,0);document.getAnimations().forEach(a=>{try{const t=a.effect&&a.effect.getComputedTiming();if(a instanceof CSSTransition||(t&&t.endTime!==Infinity))a.finish()}catch(e){}});const q=(s)=>document.querySelector('.hero '+s),r=(e)=>{const b=e.getBoundingClientRect();return{l:b.left,r:b.right,t:b.top,b:b.bottom,w:b.width,h:b.height}};
  const ph=q('.hero-phone .iphone')||q('.hero-phone');const p=r(ph),lid=r(q('.hero-laptop .lid')),base=r(q('.hero-laptop .lbase')),plinth=r(q('.hero-plinth')),copy=r(q('.hero-copy'));
  const dy=Math.max(0,p.b-innerHeight+20);scrollBy(0,dy);const ox=(p.l+Math.min(p.r,lid.r))/2,oy=(p.t+p.b)/2-dy,top=document.elementFromPoint(ox,oy);scrollTo(0,0);
  const chips=[q('.chip-a'),q('.chip-b')].map(r);
  return{p,lid,base,plinth,copy,vw:innerWidth,front:!!top&&!!top.closest('.hero-phone'),chips,shadow:getComputedStyle(q('.hero-scene'),'::after').content!=='none'}})()`);

test('studio hero: the words on the left, the laptop in the right half beside them', { skip }, async () => {
  const s = await stage();
  const mid = (s.lid.l + s.lid.r) / 2;
  assert.ok(mid >= s.vw * 0.58, `laptop centre ${mid.toFixed(0)} should be in the right half of ${s.vw}`);
  assert.ok(s.copy.r <= s.lid.l + 16, `words (right edge ${s.copy.r.toFixed(0)}) must not run under the laptop (left ${s.lid.l.toFixed(0)})`);
  assert.ok(s.lid.w >= s.vw * 0.38, `laptop is the big object on the page, got ${s.lid.w.toFixed(0)}px`);
});

test('studio hero: laptop and phone stand on the block, the phone in front of the laptop corner at a real-life size', { skip }, async () => {
  const s = await stage();
  assert.ok(s.base.b >= s.plinth.t - 2 && s.base.b <= s.plinth.t + 44, `laptop rests on the block top (base ${s.base.b.toFixed(0)}, block top ${s.plinth.t.toFixed(0)})`);
  const overlap = (s.lid.r - s.p.l) / s.p.w;
  assert.ok(overlap >= 0.2 && overlap <= 0.75, `phone should overlap the laptop by 20-75% of its width, got ${(overlap * 100).toFixed(0)}%`);
  assert.ok(s.front, 'phone must be in front of the laptop');
  const scale = s.p.h / s.lid.h;
  assert.ok(scale >= 0.6 && scale <= 0.85, `phone height should be 60-85% of the screen lid, got ${(scale * 100).toFixed(0)}%`);
  assert.ok(s.p.b >= s.base.b - 4 && s.p.b <= s.base.b + 44, `phone should stand on the same block, just in front (phone bottom ${s.p.b.toFixed(0)}, base ${s.base.b.toFixed(0)})`);
  assert.ok(s.p.r <= s.vw, 'phone must stay on screen');
});

test('studio hero: one card top right, one bottom left of the laptop, not on the phone or the words, with a contact shadow', { skip }, async () => {
  const s = await stage();
  const [a, b] = s.chips;
  const hit = (x, y) => x.l < y.r && x.r > y.l && x.t < y.b && x.b > y.t;
  assert.ok(a.l > s.vw / 2 && a.b < s.p.t + 8, 'card A should float top right, above the phone');
  assert.ok(b.l < s.lid.l + s.lid.w / 2 && b.t > s.lid.t + s.lid.h / 2, 'card B should sit bottom left of the laptop');
  assert.ok(!hit(a, s.p) && !hit(b, s.p) && !hit(a, b), 'cards must not cover the phone or each other');
  assert.ok(!hit(a, s.copy) && !hit(b, s.copy), 'cards must not cover the words');
  assert.ok(hit(a, s.lid) && hit(b, s.lid), 'cards should overlap the laptop edge for depth');
  assert.ok(a.l >= 0 && a.r <= s.vw && b.l >= 0, 'cards must stay on screen');
  assert.ok(s.shadow, 'no contact shadow under the devices');
});
