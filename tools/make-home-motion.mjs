// Turns the raw ported prototype script (src/components/v2/home-motion.raw.ts) into the site's
// page script (src/components/v2/home-motion.ts). One-off, 14 Dec 2026; kept for the record.
import fs from 'node:fs';
const RAW = 'src/components/v2/home-motion.raw.ts';
const OUT = 'src/components/v2/home-motion.ts';
const FILM_YT = process.argv[2];
let s = fs.readFileSync(RAW, 'utf8').replace(/\r\n/g, '\n');
const rep = (a, b) => { if (!s.includes(a)) throw new Error('not found: ' + a.slice(0, 90)); s = s.replace(a, () => b); };
const cut = (a, b, insert = '') => {
  const i = s.indexOf(a); if (i < 0) throw new Error('start not found: ' + a.slice(0, 90));
  const j = s.indexOf(b, i); if (j < 0) throw new Error('end not found: ' + b.slice(0, 90));
  s = s.slice(0, i) + insert + s.slice(j);
};

// wrapper, imports, config
s = s.replace(/^\/\/ @ts-nocheck\n\/\/ Ported.*\n/, '');
rep("(function(){\n'use strict';\nvar L=window.KowntLogic, doc=document, root=doc.documentElement;", "var L=Lg, doc=document, root=doc.documentElement;\nwindow.KowntLogic=Lg;");
rep('drawQr();applyApp();\n})();', 'drawQr();applyApp();');
rep("var APP={status:'soon',ios:'',android:'',page:'https://kownt.ai/app'};", 'var APP=cfg.app;');
rep('if(!reduced&&finePointer&&window.Lenis){lenis=new Lenis(', 'if(!reduced&&finePointer){lenis=new Lenis(');

// the header now looks after itself (components/v2/header.tsx)
rep('  closeMenu();\n', '');
cut('/* ---------- header and mobile menu ---------- */', '/* ---------- scroll-driven pieces ---------- */');
rep("  hdr.setAttribute('data-scrolled',String(scrollY>8));\n", '');
s = s.replace(/  var dark=\$\$\('\.app,\.close,\.foot,\.hero\[data-v="dark"\]'\)[^\n]*\n  hdr\.setAttribute\('data-dark',String\(dark\)\);\n/, '');
if (/hdr\b/.test(s.replace(/\/\*[\s\S]*?\*\//g, '').replace(FILM_YT ? '' : '§', ''))) { /* checked again after the film block below */ }

// film: YouTube IFrame API
cut('/* ---------- Promo film:', '/* ---------- Receipts: snap, read, match ---------- */', fs.readFileSync(FILM_YT, 'utf8'));

// notify form: really sends (email service form, or the visitor's email app)
cut("$('#notify').addEventListener('submit',function(e){", '\n});\n', `$('#notify').addEventListener('submit',function(e){
  e.preventDefault();var v=$('#notifyIn').value.trim(),m=$('#notifyMsg');
  if(!L.validEmail(v)){m.className='notify-msg soon-only err';m.textContent='Please enter a full email address, like name@business.co.uk.';$('#notifyIn').focus();return}
  if(cfg.notify.action){
    /* the email service's own form address: post to it in a new tab, as the newsletter form does */
    var f=doc.createElement('form');f.method='post';f.action=cfg.notify.action;f.target='_blank';
    var i=doc.createElement('input');i.type='hidden';i.name=cfg.notify.field;i.value=v;f.appendChild(i);doc.body.appendChild(f);f.submit();f.remove();
    m.className='notify-msg soon-only ok';m.textContent='Thanks. We will email you once, the day the apps go live.';$('#notifyIn').value='';return;
  }
  /* no email service yet: open the visitor's email app with the message ready */
  location.href='mailto:'+cfg.notify.email+'?subject='+encodeURIComponent('Tell me when the kownt.ai apps are live')+'&body='+encodeURIComponent('Please email me at '+v+' when the kownt.ai iPhone and Android apps are available.');
  m.className='notify-msg soon-only ok';m.textContent='Your email app should open with the message ready. Press send and we will tell you the day the apps go live.';`);

// FAQ words come from content/home-v2.ts (also used for the FAQPage structured data)
cut('var FAQ_META=[', '];\n', "var FAQ_META=homeFaq(false).map(function(f){return {t:f.topic,go:f.link.href,gt:f.link.label}})");
rep('var FAQ_META=homeFaq(false).map(function(f){return {t:f.topic,go:f.link.href,gt:f.link.label}})];\n', "var FAQ_META=homeFaq(false).map(function(f){return {t:f.topic,go:f.link.href,gt:f.link.label}});\n");
cut('function faqItems(){return [', ']}\n', "function faqItems(){return homeFaq(APP.status==='live').map(function(f){return [f.q,f.a]})");
rep("function faqItems(){return homeFaq(APP.status==='live').map(function(f){return [f.q,f.a]})]}\n", "function faqItems(){return homeFaq(APP.status==='live').map(function(f){return [f.q,f.a]})}\n");
// "Was this helpful?" recorded nothing, so it is not on the real site
s = s.replace(/\n    var hp=doc\.createElement\('div'\);hp\.className='fhelpful';[^\n]*\n    qa\('button',hp\)[^\n]*/, '');
rep('ex.appendChild(go);ex.appendChild(hp);', 'ex.appendChild(go);');

if (/\bhdr\b|closeMenu|menuBtn|fhelp|window\.Lenis/.test(s)) throw new Error('left-over prototype bits: ' + (s.match(/\bhdr\b|closeMenu|menuBtn|fhelp|window\.Lenis/) || [])[0]);

const head = `// @ts-nocheck
// The home page's motion and demos (new design, Dec 2026). Ported from the prototype's script
// (docs/prototype-v2/index.html) by tools/port-v2.mjs and tools/make-home-motion.mjs, then edited by hand.
// It works on the server-rendered markup of components/v2/home/*, once, after hydration.
import Lenis from 'lenis';
import qrcode from 'qrcode-generator';
import Lg from '@/lib/home-logic';
import { FILM, homeFaq } from '@/content/home-v2';

export type HomeConfig = {
  app: { status: 'soon' | 'live'; ios: string; android: string; page: string };
  notify: { action: string | null; field: string; email: string };
};

export function initHome(cfg: HomeConfig): void {
  if (document.documentElement.dataset.homeReady) return;
  document.documentElement.dataset.homeReady = '1';
`;
fs.writeFileSync(OUT, head + s.trim() + '\n}\n');
console.log('wrote', OUT, s.split('\n').length, 'lines');
