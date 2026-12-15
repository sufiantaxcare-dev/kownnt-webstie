// Promo film, cinematic pass (14 Dec 2026): lights dim, ambient glow, scene strip, cursor, pause chip, end card.
// Run: node --test docs/prototype-v2/film2.test.mjs
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = pathToFileURL(path.join(path.dirname(fileURLToPath(import.meta.url)), 'index.html')).href;
const W = 1440, H = 900;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 14800 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/film2-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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

const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };
const fd = () => ev(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fd')`);
const centre = async () => { await ev(`document.querySelector('#film .film-frame').scrollIntoView({block:'center'})`); await sleep(700); };
const vid = `document.querySelector('#film video.film-full')`;

test('Lights dim as the film reaches the middle of the screen', { skip }, async () => {
  await ev(`window.scrollTo(0, document.querySelector('#film').offsetTop - innerHeight*1.2)`); await sleep(600);
  assert.ok(await wait(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fd')<0.15`, 3000), `light when far away (${await fd()})`);
  await centre();
  assert.ok(await wait(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fd')>0.8`, 3000), `dark in the middle (${await fd()})`);
  const c = await ev(`getComputedStyle(document.querySelector('#h-film')).color`);
  const n = c.match(/[\d.]+/g).map(Number), r = /^color\(srgb/.test(c) ? n[0] * 255 : n[0];
  assert.ok(r > 180, `heading turns light on the dark (${c})`);
});

test('Poster title types in, letter by letter, in the film lettering', { skip }, async () => {
  const t = await ev(`(()=>{const e=document.querySelector('#film .film-title');return e&&{aria:e.getAttribute('aria-label'),n:e.querySelectorAll('i').length,in:e.classList.contains('in')}})()`);
  assert.ok(t, 'title exists');
  assert.equal(t.aria, 'Sound familiar?');
  assert.equal(t.n, 'Soundfamiliar?'.length, 'one span per letter');
  assert.ok(await wait(`document.querySelector('#film .film-title').classList.contains('in')`, 3000), 'types in once seen');
  const d = await ev(`[...document.querySelectorAll('#film .film-title i')].map(i=>parseFloat(i.style.getPropertyValue('--k')))`);
  assert.ok(d[d.length - 1] > d[0], 'staggered');
});

test('Scene strip: seven cards with a still from each scene', { skip }, async () => {
  const s = await ev(`[...document.querySelectorAll('#film .film-ch button')].map(b=>{const i=b.querySelector('img');return {t:+b.dataset.t,ok:!!i&&i.complete&&i.naturalWidth>0,txt:b.textContent.replace(/\\s+/g,' ').trim(),bar:!!b.querySelector('.sp')}})`);
  assert.equal(s.length, 7);
  assert.ok(s.every((x) => x.ok), 'every still loads');
  assert.ok(s.every((x) => x.bar), 'every card has a progress bar');
  assert.match(s[1].txt, /0:28.*Snap a receipt/);
});

test('A play cursor follows the pointer over the poster', { skip }, async () => {
  await centre();
  const p = await ev(`(()=>{const r=document.querySelector('#film .film-frame').getBoundingClientRect();return {x:Math.round(r.left+r.width*.7),y:Math.round(r.top+r.height*.4)}})()`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x - 40, y: p.y - 20 }); await sleep(60);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y }); await sleep(900);
  const c = await ev(`(()=>{const e=document.querySelector('#film .film-cursor');const r=e.getBoundingClientRect();return {on:e.classList.contains('on'),x:r.left+r.width/2,y:r.top+r.height/2,txt:e.textContent.trim()}})()`);
  assert.ok(c.on, 'cursor shows');
  assert.match(c.txt, /Play/);
  assert.ok(Math.abs(c.x - p.x) < 30 && Math.abs(c.y - p.y) < 30, `follows the pointer (${Math.round(c.x)},${Math.round(c.y)} vs ${p.x},${p.y})`);
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5 }); await sleep(300);
  assert.equal(await ev(`document.querySelector('#film .film-cursor').classList.contains('on')`), false, 'hides when the pointer leaves');
});

test('Playing: full dark, ambient glow from the picture, scene progress fills', { skip }, async () => {
  await ev(`document.querySelector('#film .film-play').click()`);
  assert.ok(await wait(`(()=>{const v=${vid};return v&&!v.paused&&v.currentTime>0.3})()`, 8000), 'plays ' + JSON.stringify(await ev(`(()=>{const v=${vid};return v&&{p:v.paused,t:v.currentTime,rs:v.readyState,ns:v.networkState,err:v.error&&v.error.code,st:document.querySelector('#film .film-frame').dataset.state}})()`)));
  assert.ok(await ev(`document.querySelector('#film').classList.contains('theatre')`), 'theatre mode');
  assert.ok(await wait(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fd')>0.98`, 3000), 'fully dark while playing');
  const n1 = await ev(`+document.querySelector('#film canvas.film-amb').dataset.drawn||0`);
  await sleep(1500);
  const n2 = await ev(`+document.querySelector('#film canvas.film-amb').dataset.drawn||0`);
  assert.ok(n2 > n1, `glow keeps drawing from the film (${n1} -> ${n2})`);
  const sp = await ev(`+getComputedStyle(document.querySelector('#film .film-ch button[data-t="0"]')).getPropertyValue('--sp')`);
  assert.ok(sp > 0 && sp < 1, `first scene bar part filled (${sp})`);
});

test('Pausing shows where you are and a way to start', { skip }, async () => {
  await ev(`document.querySelector('#film .film-ch button[data-t="28"]').click()`);
  assert.ok(await wait(`${vid}.currentTime>=29`, 8000), 'reaches 0:29');
  await ev(`${vid}.pause()`);
  assert.ok(await wait(`(()=>{const e=document.querySelector('#film .film-paused');return !!e.offsetParent&&getComputedStyle(e).opacity>0.5})()`, 2500), 'paused chip shows');
  const p = { txt: await ev(`document.querySelector('#film .film-paused').textContent.replace(/\\s+/g,' ')`) };
  assert.match(p.txt, /Paused at 0:(29|3\d)/);
  assert.match(p.txt, /Snap a receipt/);
  assert.equal(await ev(`document.querySelector('#film').classList.contains('theatre')`), true, 'still dark when paused');
});

test('End card: start a trial or watch again', { skip }, async () => {
  await ev(`(()=>{const v=${vid};v.currentTime=v.duration-0.4;return v.play()})()`);
  assert.ok(await wait(`!!document.querySelector('#film .film-end').offsetParent&&getComputedStyle(document.querySelector('#film .film-end')).opacity>0.5`, 6000), 'end card shows');
  assert.equal(await ev(`document.querySelector('#film .film-end a.btn').getAttribute('href')`), '#start');
  assert.match(await ev(`document.querySelector('#film .film-end').textContent`), /Start free trial/);
  await ev(`document.querySelector('#film .film-again').click()`);
  assert.ok(await wait(`(()=>{const v=${vid};return !v.paused&&v.currentTime<3})()`, 6000), 'plays again from the start');
  assert.equal(await ev(`document.querySelector('#film .film-frame').dataset.ended`), 'false', 'end card hides');
  await ev(`${vid}.pause()`);
});
