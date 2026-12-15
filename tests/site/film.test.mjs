// Promo film section check (ported to the real site 14 Dec 2026). Runs the prototype in headless Chrome.
// Run: npm run build, then node --test tests/site/film.test.mjs
import { siteUrl, YT_STUB } from './_harness.mjs';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const CHROME = ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => fs.existsSync(p));
const PAGE = await siteUrl('/');
const W = 1440, H = 900;
const ID = '9zWEuTOdCv8';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !CHROME && 'Chrome not found';

let proc, ws, send, ev;
before(async () => {
  if (!CHROME) return;
  const port = 14500 + Math.floor(Math.random() * 300);
  proc = spawn(CHROME, ['--headless=new', '--disable-gpu', '--autoplay-policy=no-user-gesture-required', `--remote-debugging-port=${port}`, `--user-data-dir=${process.env.TEMP || '/tmp'}/film-${port}`, '--hide-scrollbars', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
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
  await ev(YT_STUB);
});
after(() => { try { ws?.close(); } catch {} proc?.kill(); });

const wait = async (expr, ms = 5000) => { const end = Date.now() + ms; let v; while (Date.now() < end) { v = await ev(expr); if (v) return v; await sleep(120); } return v; };

test('Film: its own section right after the trust strip, before the product tour', { skip }, async () => {
  const order = await ev(`[...document.querySelectorAll('main > section')].map(s=>s.id||s.className.split(' ')[0])`);
  const i = order.indexOf('film');
  assert.ok(i > 0, 'section #film exists');
  assert.equal(order[i - 1], 'proof');
  assert.equal(order[i + 1], 'product');
  assert.ok(await ev(`!!document.querySelector('#film h2')`), 'has a heading');
  assert.ok(await ev(`!!document.querySelector('#film .film-poster img[src$="film-poster.jpg"]')`), 'poster picture');
});

test('Film: a silent loop plays in the poster once it is on screen', { skip }, async () => {
  assert.equal(await ev(`(()=>{const v=document.querySelector('#film video.film-loop');return v&&v.muted&&v.loop&&!v.autoplay})()`), true, 'muted loop, started by script');
  await ev(`document.querySelector('#film .film-frame').scrollIntoView({block:'center'})`);
  assert.ok(await wait(`!document.querySelector('#film video.film-loop').paused`, 4000), 'loop playing in view');
});

test('Film: grows to full size as it scrolls into the middle', { skip }, async () => {
  await ev(`window.scrollTo(0, document.querySelector('#film').offsetTop - innerHeight*0.9)`); await sleep(500);
  const early = await ev(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fs')`);
  await ev(`document.querySelector('#film .film-frame').scrollIntoView({block:'center'})`); await sleep(500);
  const mid = await ev(`+getComputedStyle(document.querySelector('#film')).getPropertyValue('--fs')`);
  assert.ok(early < 0.5, `small at first (${early})`);
  assert.ok(mid > 0.95, `full size in the middle (${mid})`);
});

test('Film: play button loads the YouTube film in place', { skip }, async () => {
  const label = await ev(`document.querySelector('#film .film-play').getAttribute('aria-label')`);
  assert.match(label, /Play the kownt\.ai film/);
  assert.match(await ev(`document.querySelector('#film .film-play').textContent`), /1:46/);
  assert.equal(await ev(`document.querySelectorAll('#film iframe').length`), 0, 'nothing loads from YouTube before a click');
  await ev(`document.querySelector('#film .film-play').click()`);
  assert.ok(await wait(`!!document.querySelector('#film .film-player iframe')`, 4000), 'player inserted');
  const src = await ev(`document.querySelector('#film iframe').src`);
  assert.match(src, new RegExp(`^https://www\\.youtube-nocookie\\.com/embed/${ID}\\?`));
  assert.match(src, /autoplay=1/);
  assert.match(src, /rel=0/);
  assert.match(src, /playsinline=1/);
  assert.ok(await wait(`window.__yt&&window.__yt.getPlayerState()===1`, 3000), 'playing');
  assert.equal(await ev(`document.querySelector('#film .film-frame').dataset.state`), 'playing');
  assert.match(await ev(`document.querySelector('#film iframe').title`), /kownt\.ai film/);
  assert.ok(await ev(`document.querySelector('#film video.film-loop').paused`), 'loop stops when the film plays');
});

test('Film: chapters jump to each scene and keep the YouTube link in step', { skip }, async () => {
  const ch = await ev(`[...document.querySelectorAll('#film .film-ch button')].map(b=>({t:+b.dataset.t,txt:b.textContent.replace(/\\s+/g,' ').trim()}))`);
  assert.equal(ch.length, 7);
  assert.deepEqual(ch.map((c) => c.t), [0, 28, 36, 44, 52, 65, 85]);
  assert.match(ch[4].txt, /0:52/);
  await ev(`document.querySelector('#film .film-ch button[data-t="52"]').click()`);
  assert.ok(await wait(`window.__yt.calls.includes('seek:52')&&window.__yt.getCurrentTime()>=52&&window.__yt.getCurrentTime()<56`, 4000), 'film jumps to 0:52');
  assert.ok(await wait(`document.querySelector('#film .film-ch button[data-t="52"]').getAttribute('aria-current')==='true'`, 2000));
  assert.equal(await ev(`document.querySelectorAll('#film .film-ch [aria-current="true"]').length`), 1);
  assert.match(await ev(`document.querySelector('#film .film-yt').href`), new RegExp(`watch\\?v=${ID}&t=52`));
  assert.equal(await ev(`document.querySelectorAll('#film iframe').length`), 1, 'one player, reused');
  await ev(`window.__yt.pauseVideo()`);
});

test('Film: phone layout has no sideways scroll; chapters swipe', { skip }, async () => {
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await sleep(600);
  const r = await ev(`(()=>{const f=document.querySelector('#film');const fr=f.querySelector('.film-frame').getBoundingClientRect();const c=f.querySelector('.film-ch');return {over:[...f.querySelectorAll('*')].some(e=>!e.closest('.film-ch')&&!e.closest('.film-dark')&&e.getBoundingClientRect().right>391)||f.querySelector('.film-ch').getBoundingClientRect().right>391,frameRight:fr.right,ox:getComputedStyle(c).overflowX}})()`);
  assert.equal(r.over, false);
  assert.ok(r.frameRight <= 391);
  assert.equal(r.ox, 'auto');
});
