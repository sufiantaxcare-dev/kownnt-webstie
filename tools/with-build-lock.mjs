// Runs a shell command while holding a folder lock, so parallel workers never build or test
// the shared out/ folder at the same time. Usage: node tools/with-build-lock.mjs "npm run build && node --test ..."
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
const LOCK = new URL('../.build-lock', import.meta.url);
const cmd = process.argv.slice(2).join(' ');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const end = Date.now() + 25 * 60 * 1000;
for (;;) {
  try { fs.mkdirSync(LOCK); break; } catch {
    try { if (Date.now() - fs.statSync(LOCK).mtimeMs > 15 * 60 * 1000) { fs.rmSync(LOCK, { recursive: true, force: true }); continue; } } catch {}
    if (Date.now() > end) { console.error('Gave up waiting for the build lock'); process.exit(2); }
    await sleep(3000);
  }
}
let code = 1;
try { code = spawnSync('bash', ['-c', cmd], { stdio: 'inherit' }).status ?? 1; } finally { fs.rmSync(LOCK, { recursive: true, force: true }); }
process.exit(code);
