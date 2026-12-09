// Phase 0 check (docs/dynamic-site/TESTING.md): preview hosts must tell search engines not to index them.
// Usage: node scripts/check-preview-noindex.mjs [url ...]   (default: the Netlify preview)
const urls = process.argv.slice(2).length ? process.argv.slice(2) : ['https://kownt-ai.netlify.app/', 'https://kownt-ai.netlify.app/accountants'];
let failed = 0;
for (const url of urls) {
  const res = await fetch(url, { redirect: 'manual' });
  const tag = res.headers.get('x-robots-tag') ?? '';
  const ok = /noindex/i.test(tag);
  if (!ok) failed++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${res.status}  ${url}  X-Robots-Tag: ${tag || '(none)'}`);
}
process.exit(failed ? 1 : 0);
