// One-off port of docs/prototype-v2 into the Next.js site (14 Dec 2026).
// Writes: src/app/(v2)/v2.css, src/components/v2/sprite.tsx, src/components/v2/home/*.tsx,
// src/components/v2/footer.raw.tsx (hand-edited into footer.tsx), src/components/v2/home-motion.raw.ts
// (hand-edited into home-motion.ts), src/lib/home-logic.ts and public/img/.
// Run from the repo root: node tools/port-v2.mjs
import fs from 'node:fs';
import path from 'node:path';
import { htmlToJsx } from './html-to-jsx.mjs';

const ROOT = process.cwd();
const P = path.join(ROOT, 'docs/prototype-v2');
const html = fs.readFileSync(path.join(P, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
const between = (a, b, from = 0) => {
  const i = html.indexOf(a, from); if (i < 0) throw new Error('not found: ' + a);
  const j = html.indexOf(b, i + a.length); if (j < 0) throw new Error('not found: ' + b);
  return html.slice(i + a.length, j);
};
const write = (rel, s) => { const f = path.join(ROOT, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); console.log('wrote', rel); };
const rewrite = (name, val) => ((name === 'src' || name === 'poster') && val.startsWith('img/') ? '/' + val : val);
const jsx = (h) => htmlToJsx(h, { rewrite });
const indent = (s, n) => s.split('\n').map((l) => (l.trim() ? ' '.repeat(n) + l : l)).join('\n');
const HEAD = '// Ported from docs/prototype-v2/index.html by tools/port-v2.mjs (14 Dec 2026), then edited by hand.\n';

/* CSS */
let css = between('<style>', '</style>');
css = css.replace("--f:'Geist',", '--f:var(--font-geist),');
css = css.replace(/\/\* prototype switch \(not part of the design\) \*\/\n/, '').split('\n').filter((l) => !/\.proto\b/.test(l)).join('\n');
css = css.replace(/body\[data-app=/g, '[data-app=');
css = css.replace(/url\((['"]?)img\//g, 'url($1/img/');
if (/\.proto\b/.test(css)) throw new Error('prototype switch CSS left over');
write('src/app/(v2)/v2.css', '/* The new design (Dec 2026). Ported from docs/prototype-v2/index.html; see docs/REDESIGN_PLAN.md. */\n' + css.trim() + '\n');

/* SVG sprite */
const spriteHtml = between('<body data-app="soon" data-store="desktop">', '<header');
write('src/components/v2/sprite.tsx', HEAD + '/** Icons and the logo, used across the page with <use href="#id" />. */\nexport function Sprite(): React.JSX.Element {\n  return (\n' + indent(jsx(spriteHtml.trim()), 4) + '\n  );\n}\n');

/* Home sections */
const main = between('<main id="top">', '</main>');
const NAMES = { 'HERO': 'Hero', 'PROOF': 'Proof', 'FILM': 'Film', 'PRODUCT TOUR': 'Tour', 'FEATURE ROWS': 'Features', 'MOBILE APP': 'AppBand', 'MTD': 'Mtd', 'WHO': 'Who', 'SECURITY': 'Security', 'PRICING': 'Pricing', 'FAQ': 'Faq', 'CLOSE': 'Close' };
const parts = main.split(/<!-- (?:\d+\w? )?([A-Z ]+) -->/);
const made = [];
for (let i = 1; i < parts.length; i += 2) {
  const key = parts[i].trim(), name = NAMES[key];
  if (!name) throw new Error('unknown section ' + key);
  let body = jsx(parts[i + 1].trim());
  const usesSite = /href="#start"(>[^<]*Start (?:30-day )?free trial)/.test(body);
  body = body.replace(/href="#start"(>[^<]*Start (?:30-day )?free trial)/g, 'href={site.getStartedUrl}$1');
  const file = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  write(`src/components/v2/home/${file}.tsx`, HEAD + (usesSite ? "import { site } from '@/content/site';\n\n" : '\n') + `export function ${name}(): React.JSX.Element {\n  return (\n` + indent(body, 4) + '\n  );\n}\n');
  made.push([name, file]);
}
write('src/components/v2/home/index.ts', made.map(([n, f]) => `export { ${n} } from './${f}';`).join('\n') + '\n');

/* Footer (raw; links are put in by hand) */
write('src/components/v2/footer.raw.tsx', HEAD + 'export function FooterRaw(): React.JSX.Element {\n  return (\n' + indent(jsx('<footer class="foot">' + between('<footer class="foot">', '</footer>') + '</footer>'), 4) + '\n  );\n}\n');

/* Page script (raw) */
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
write('src/components/v2/home-motion.raw.ts', '// @ts-nocheck\n' + HEAD + script);

/* Logic */
const logic = fs.readFileSync(path.join(P, 'logic.js'), 'utf8');
const a = logic.indexOf("'use strict';"), b = logic.lastIndexOf('});');
write('src/lib/home-logic.ts', '// @ts-nocheck\n// Pure logic for the home page (no DOM). Ported from docs/prototype-v2/logic.js (14 Dec 2026). Tested by tests/site/logic.test.mjs.\nconst L = (function () {\n  ' + logic.slice(a, b).trim() + '\n})();\n\nexport default L;\n');

/* Images (the film plays from YouTube on the site, so the local copy stays out) */
const SKIP = new Set(['film.mp4']);
fs.mkdirSync(path.join(ROOT, 'public/img'), { recursive: true });
for (const f of fs.readdirSync(path.join(P, 'img'))) if (!SKIP.has(f)) fs.copyFileSync(path.join(P, 'img', f), path.join(ROOT, 'public/img', f));
console.log('copied images');
