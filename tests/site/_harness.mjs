// Serves the static build (out/) on a free local port, for the browser tests.
// Run `npm run build` first. Use SITE_URL to test another address instead (e.g. http://localhost:3100).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../out');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4', '.json': 'application/json', '.txt': 'text/plain', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };

function find(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]).replace(/\/+$/, '') || '/';
  const tries = clean === '/' ? ['index.html'] : [clean.slice(1), clean.slice(1) + '.html', clean.slice(1) + '/index.html'];
  for (const t of tries) {
    const f = path.join(OUT, t);
    if (f.startsWith(OUT) && fs.existsSync(f) && fs.statSync(f).isFile()) return f;
  }
  return null;
}

/** Starts the server once per test file and returns the address of `p` on it. */
export async function siteUrl(p = '/') {
  if (process.env.SITE_URL) return new URL(p, process.env.SITE_URL).href;
  if (!fs.existsSync(path.join(OUT, 'index.html'))) throw new Error('No build in out/. Run `npm run build` first.');
  const server = http.createServer((req, res) => {
    const f = find(req.url || '/');
    if (!f) { res.writeHead(404, { 'content-type': 'text/html' }); res.end(fs.existsSync(path.join(OUT, '404.html')) ? fs.readFileSync(path.join(OUT, '404.html')) : 'Not found'); return; }
    const stat = fs.statSync(f), type = TYPES[path.extname(f)] || 'application/octet-stream';
    const range = req.headers.range && /bytes=(\d*)-(\d*)/.exec(req.headers.range);
    if (range) {
      const start = range[1] ? +range[1] : 0, end = range[2] ? +range[2] : stat.size - 1;
      res.writeHead(206, { 'content-type': type, 'content-range': `bytes ${start}-${end}/${stat.size}`, 'accept-ranges': 'bytes', 'content-length': end - start + 1 });
      fs.createReadStream(f, { start, end }).pipe(res);
      return;
    }
    res.writeHead(200, { 'content-type': type, 'content-length': stat.size, 'accept-ranges': 'bytes' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  server.unref();
  return `http://127.0.0.1:${server.address().port}${p}`;
}

/**
 * A stand-in for the YouTube IFrame API, for tests: evaluate it in the page before the film is played.
 * It builds the same embed address the real API would, keeps its own clock while "playing",
 * and reports state changes (1 playing, 2 paused, 0 ended) like YouTube does. The last player is window.__yt.
 */
export const YT_STUB = `(() => {
  class Player {
    constructor(el, o) {
      const node = typeof el === 'string' ? document.getElementById(el) : el;
      const v = o.playerVars || {}, q = new URLSearchParams();
      for (const k of Object.keys(v)) q.set(k, v[k]);
      this.f = document.createElement('iframe');
      this.f.src = (o.host || 'https://www.youtube.com') + '/embed/' + o.videoId + '?' + q.toString();
      node.replaceWith(this.f);
      this.o = o; this.t = +(v.start || 0); this.s = -1; this.at = 0; this.calls = [];
      window.__yt = this;
      setTimeout(() => { o.events && o.events.onReady && o.events.onReady({ target: this }); }, 20);
      this.tick = setInterval(() => {
        if (this.s !== 1) return;
        this.t = Math.min(this.getDuration(), this.t + (performance.now() - this.at) / 1000); this.at = performance.now();
        if (this.t >= this.getDuration()) this.set(0);
      }, 50);
    }
    set(s) { this.s = s; this.at = performance.now(); this.o.events && this.o.events.onStateChange && this.o.events.onStateChange({ target: this, data: s }); }
    playVideo() { this.calls.push('play'); if (this.t >= this.getDuration()) this.t = 0; this.set(1); }
    pauseVideo() { this.calls.push('pause'); if (this.s === 1) this.set(2); }
    seekTo(t) { this.calls.push('seek:' + t); this.t = t; this.at = performance.now(); }
    getCurrentTime() { if (this.s === 1) { this.t = Math.min(this.getDuration(), this.t + (performance.now() - this.at) / 1000); this.at = performance.now(); } return this.t; }
    getDuration() { return 106; }
    getPlayerState() { return this.s; }
    getIframe() { return this.f; }
    destroy() { clearInterval(this.tick); }
  }
  window.YT = { Player, PlayerState: { ENDED: 0, PLAYING: 1, PAUSED: 2 }, loaded: 1 };
})()`;
